
import asyncio

from google.antigravity import (
    Agent,
    LocalOpenAIAgentConfig,
    CapabilitiesConfig,
    BuiltinTools,
)

from google.antigravity.connections.connection import DebugConfig


PROJECT_PATH = r"C:\Users\Raja\Dropbox\finalyr_pr2\finalyr_pr1"


async def main():

    config = LocalOpenAIAgentConfig(
        model="qwen2.5-coder:3b",
        base_url="http://localhost:11434/v1",
        workspaces=[PROJECT_PATH],

        capabilities=CapabilitiesConfig(
            enabled_tools=[BuiltinTools.VIEW_FILE]
        ),

        debug_config=DebugConfig(
            logging_level="DEBUG"
        ),

        system_instructions=(
            "You are a software development assistant. "
            "Read project files when requested. "
            "Never modify or delete files."
        ),
    )

    async with Agent(config=config) as agent:

        response = await agent.chat(
            "Read test_local_agent.py using the view_file tool. "
            "Summarize its contents. Do not modify anything."
        )

        print(await response.text())


if __name__ == "__main__":
    asyncio.run(main())
