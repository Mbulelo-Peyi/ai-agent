# Multi-Source AI Agent Challenge

## Challenge Overview

This project features an intelligent, multi-source AI agent built to answer questions by leveraging multiple data sources. The agent can query a local SQLite database, extract information from document files, and fetch external data from the web using bash commands. It offers both a command-line interface (CLI) and a web-based frontend for interaction.

## Key Features

  * **Intelligent Routing**: The agent analyzes user queries to determine the most relevant data source. It can route a question to the appropriate tool, whether it's a database, a document search, or a bash command.
  * **Multiple Data Sources**:
      * **SQLite Databases**: Queries `.db` files located in the `data/sqlite` directory. It can dynamically discover and use the schema of a specified database.
      * **Document Context**: Searches for relevant information within `.txt` files in the `data/documents` directory.
      * **External Data (Bash)**: Can propose and, with user approval, execute bash commands to gather external information, for example, using `curl` to fetch web content.
  * **Conversational Interface**: The agent supports two interfaces for user interaction:
      * **Command-Line Interface (CLI)**: A direct terminal-based chat where users can type questions and receive answers. This interface also manages the approval process for bash commands.
      * **Web Frontend**: A modern, responsive chat application built with React, which communicates with the backend server via a REST API.

-----

## Getting Started

### Prerequisites

  * Node.js (v18 or higher recommended)
  * A Hugging Face API key

### 1\. Setup Instructions

1.  **Clone the repository**:
    ```bash
    git clone https://github.com/Curling-AI/hiring-challenge-alpha.git
    cd hiring-challenge-alpha
    ```
2.  **Install dependencies**:
    ```bash
    npm install
    ```
3.  **Configure environment variables**:
      * Create a `.env` file in the project root by copying the `.env.example` file.
      * Add your Hugging Face API key to the `HF_API_KEY` variable.
      * The `MODEL`, `AGENT_MAX_TOKENS`, and `AGENT_TEMPERATURE` variables can be customized in the `config.js` file or overridden in `.env`.
4.  **Add data files**:
      * Place your SQLite `.db` files in the `data/sqlite` directory. A `music.db` and `test.db` are expected to be present for testing.
      * Place your `.txt` documents in the `data/documents` directory. `economy_books.txt` is an example.

### 2\. Running the Agent

You can run the agent using one of two methods:

#### CLI (Command-Line Interface)

For a quick, terminal-based interaction:

```bash
npm run cli
```

This will start the agent in your terminal, where you can type your questions directly.

#### Web Frontend

To use the web-based chat interface, you must run both the backend server and the frontend application concurrently. The `concurrently` package is configured in `package.json` to handle this.

```bash
npm run concurrent
```

This script runs the Express server on port 5000 and the Vite development server for the React frontend.

Open your browser and navigate to `http://localhost:5173` to access the chat interface.

-----

## Testing Your Implementation

You can test the agent's functionality with the following sample questions:

1.  **SQLite Query**: Ask a question that requires database access.

      * `What are the tables in the music.db database?`
      * `From the music.db database, show me all the artists.`
      * `Tell me the names of all the songs in the music.db database.`

2.  **Document Context**: Ask a question that requires reading a document.

      * `Tell me about the economy books mentioned in the documents.`

3.  **Bash Commands**: Ask a question that triggers a bash command.

      * `Fetch the current time from the web.`
      * `Use curl to get the contents of the Google homepage.`
      * `What's the weather like in New York?`
        When a bash command is proposed, the CLI will prompt you to type `yes` or `no` for approval before execution.

4.  **Combined Queries**: The agent is designed to handle multi-step questions. For example:

      * `Who wrote 'The Wealth of Nations' from the economy documents, and what's the population of their home country from the database?`

## Project Structure

The project is organized into logical directories to separate concerns.

  * `server/`: Contains the backend logic.
      * `agent.js`: The central hub for agent logic and routing.
      * `cli.js`: The command-line interface entry point.
      * `index.js`: The Express server and API endpoints.
      * `config.js`: Centralized configuration management.
      * `tools/`: Directory for individual agent capabilities.
          * `sqlite.js`: Functions for SQLite database interactions.
          * `docs.js`: Functions for searching documents.
          * `bash.js`: Logic for executing bash commands with user approval.
  * `client/`: Contains the React frontend code.
      * `App.jsx`: The main component for the chat interface.
      * `main.jsx`: The entry point for the React application.
  * `data/`: Contains the data files used by the agent.
      * `sqlite/`: For `.db` files.
      * `documents/`: For `.txt` files.

-----

## License

This project is licensed under the MIT License. See the `LICENSE` file for details.