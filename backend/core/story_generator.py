import json
import re
import os
from sqlalchemy.orm import Session
from dotenv import load_dotenv

from langchain_groq import ChatGroq
from langchain_core.prompts import ChatPromptTemplate
from langchain_core.output_parsers import PydanticOutputParser

from core.prompts import STORY_PROMPT
from core.config import settings
from models.story import Story, StoryNode
from core.models import StoryLLMResponse, StoryNodeLLM

load_dotenv()

class StoryGenerator:

    @classmethod
    def _get_llm(cls, model_name: str = None):
        api_key = settings.GROQ_API_KEY or os.getenv("GROQ_API_KEY")
        selected_model = model_name or settings.DEFAULT_GROQ_MODEL or "llama-3.3-70b-versatile"
        
        if not api_key:
            raise ValueError("GROQ_API_KEY is not set. Please add GROQ_API_KEY to your .env file or environment variables.")

        return ChatGroq(
            model=selected_model,
            groq_api_key=api_key,
            temperature=0.7,
            max_tokens=4096
        )

    @classmethod
    def _clean_json_output(cls, raw_text: str) -> str:
        """Helper to extract clean JSON even if LLM includes markdown fences or commentary."""
        text = raw_text.strip()
        # Look for ```json ... ``` or ``` ... ```
        fence_match = re.search(r"```(?:json)?\s*([\s\S]*?)\s*```", text, re.IGNORECASE)
        if fence_match:
            return fence_match.group(1).strip()
        # Look for { ... }
        json_match = re.search(r"(\{[\s\S]*\})", text)
        if json_match:
            return json_match.group(1).strip()
        return text

    @classmethod
    def generate_story(cls, db: Session, session_id: str, theme: str = "fantasy", model_name: str = None) -> Story:
        llm = cls._get_llm(model_name)
        story_parser = PydanticOutputParser(pydantic_object=StoryLLMResponse)

        prompt = ChatPromptTemplate.from_messages([
            (
                "system",
                STORY_PROMPT
            ),
            (
                "human",
                f"Create the story with this theme: {theme}"
            )
        ]).partial(format_instructions=story_parser.get_format_instructions())

        raw_response = llm.invoke(prompt.invoke({}))

        response_text = raw_response
        if hasattr(raw_response, "content"):
            response_text = raw_response.content

        cleaned_text = cls._clean_json_output(response_text)

        try:
            story_structure = story_parser.parse(cleaned_text)
        except Exception as e:
            # Fallback to direct json dict validation if PydanticOutputParser was strict
            try:
                data = json.loads(cleaned_text)
                story_structure = StoryLLMResponse.model_validate(data)
            except Exception as parse_err:
                raise ValueError(f"Could not parse generated story: {parse_err}. Raw output: {cleaned_text[:200]}") from e

        story_db = Story(title=story_structure.title, session_id=session_id)
        db.add(story_db)
        db.flush()

        root_node_data = story_structure.rootNode
        if isinstance(root_node_data, dict):
            root_node_data = StoryNodeLLM.model_validate(root_node_data)

        cls._process_story_node(db, story_db.id, root_node_data, is_root=True)

        db.commit()
        return story_db

    @classmethod
    def _process_story_node(cls, db: Session, story_id: int, node_data: StoryNodeLLM, is_root: bool = False) -> StoryNode:
        node = StoryNode(
            story_id=story_id,
            content=node_data.content if hasattr(node_data, "content") else node_data["content"],
            is_root=is_root,
            is_ending=node_data.isEnding if hasattr(node_data, "isEnding") else node_data["isEnding"],
            is_winning_ending=node_data.isWinningEnding if hasattr(node_data, "isWinningEnding") else node_data["isWinningEnding"],
            options=[]
        )
        db.add(node)
        db.flush()

        if not node.is_ending and (hasattr(node_data, "options") and node_data.options):
            options_list = []
            for option_data in node_data.options:
                next_node = option_data.nextNode

                if isinstance(next_node, dict):
                    next_node = StoryNodeLLM.model_validate(next_node)

                child_node = cls._process_story_node(db, story_id, next_node, False)

                options_list.append({
                    "text": option_data.text,
                    "node_id": child_node.id
                })

            node.options = options_list

        db.flush()
        return node