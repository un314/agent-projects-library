# Agent Projects & Skills Library

**English** | [简体中文](README.zh-CN.md)

A curated archive of **18 hands-on Agent project playbooks**, **54 reusable skills (`skills/`)**, and an **open-source Agent project catalog (`catalog/`, 165 indexed projects)**. Each of the 18 core playbooks has a detailed reading note covering its positioning, problem solved, tech stack, core workflow, reusable parts, and implementation difficulty; the `originals/` directory keeps all original PDFs plus an industry trend chart.

## Contents

| No. | Project | One-line description |
| --- | --- | --- |
| 01 | [E-commerce Intelligent Customer Service](projects/01-电商智能客服.md) | Full-stack customer service system with LLM + RAG + intent recognition + sentiment analysis, including human handoff and ticketing |
| 02 | [Dify Enterprise Agent Assistant](projects/02-Dify企业级智能体助手.md) | Enterprise assistant using Dify as the AI middle platform, with FastAPI handling only orchestration and permissions |
| 03 | [LLM Financial Analysis Agent](projects/03-LLM金融分析Agent.md) | Orchestrator + three agents (investment research/risk control/strategy) working in parallel, with LLMOps and DataOps |
| 04 | [AI Paper Writing System](projects/04-AI论文写作系统.md) | Five-stage long-document generation with LangGraph, supporting streaming output and version rollback |
| 05 | [Financial Reimbursement Review System](projects/05-财务报销审核系统.md) | Reimbursement review and approval flow with document recognition + rule engine + RAG + multi-agent |
| 06 | [Livestream Selling AI Agent](projects/06-直播带货AI%20Agent.md) | Real-time intent recognition and script recommendation from danmaku, pushed to the host within 2 seconds |
| 07 | [Diabetes AI Health Assistant](projects/07-糖尿病健康助手.md) | Closed-loop chronic disease management across blood glucose/diet/medication/exercise data |
| 08 | [Game Testing Agent](projects/08-游戏测试Agent.md) | Master/executor/analyzer agents: simulated operations + screenshot judgment + bug deduplication |
| 09 | [Legal Consultation Agent](projects/09-法律咨询Agent.md) | Case-base RAG Q&A + legal document template generation, emphasizing traceable sources |
| 10 | [Intelligent Diet Planning Assistant](projects/10-智能饮食规划助手.md) | Generates 7-day meal plans and shopping lists from health checkup data + taste preferences |
| 11 | [AI Public Opinion Monitoring](projects/11-AI智能舆情监控系统.md) | Multi-platform collection + sentiment intensity analysis + hotspot tracking + tiered alerts |
| 12 | [AI Nutritionist Agent](projects/12-AI营养师Agent.md) | Four-stage pipeline: health analysis → nutrition planning → meal generation → quality review |
| 13 | [E-commerce Operations Agent](projects/13-电商运营Agent.md) | Operations middle platform composed of four agent types: product selection/pricing/marketing/analysis |
| 14 | [Intelligent Travel Planning Agent](projects/14-智能旅行规划Agent.md) | Six-node LangGraph workflow with conditional edges and retry loops |
| 15 | [WealthAI Intelligent Wealth Management](projects/15-WealthAI智能财富管理.md) | Intent-routing agent with position monitoring + AI advisory + market data + risk alerts |
| 16 | [MoveRenovateAI Moving & Renovation Planning](projects/16-MoveRenovateAI搬家装修规划.md) | Two independent agent pipelines for moving and renovation running side by side |
| 17 | [InterviewAI Interview Simulation](projects/17-InterviewAI面试模拟.md) | Multi-round follow-up mock interviews + dimension scoring + retrospective report |
| 18 | [PaperAI Paper Deep Reading](projects/18-PaperAI论文精读.md) | Structured PDF parsing + full-text Q&A with source citations + note management |

## Grouped by Scenario

**Customer Service & Marketing**
01 E-commerce Customer Service · 06 Livestream Selling · 11 Public Opinion Monitoring · 13 E-commerce Operations

This group all addresses "outward-facing engagement": how to receive customers, how to promote, what the outside world is saying, and how to sell goods. The common thread is a strong dependence on real-time data streams and knowledge bases, and all require human-machine collaboration.

**Enterprise Knowledge & Office**
02 Dify Agent Assistant · 04 Paper Writing · 17 Interview Simulation · 18 Paper Deep Reading

This group addresses "knowledge production and consumption": turning documents into queryable knowledge bases, and turning writing and training into controllable processes. The technical core is RAG + multi-turn dialogue.

**Finance & Financial Services**
03 Financial Analysis · 05 Reimbursement Review · 15 Wealth Management

This group has the highest accuracy requirements, all adopting a combination of "rules + retrieval + model" rather than letting the model run unguarded. 05 is closest to corporate finance scenarios.

**Healthcare & Life Services**
07 Diabetes Assistant · 10 Diet Planning · 12 Nutritionist · 14 Travel Planning · 16 Moving & Renovation

This group consists of typical consumer-facing personalized advisors, with a common structure: "collect user constraints → retrieve domain knowledge → generate a plan → output a checklist/guide".

**R&D & Professional Services**
08 Game Testing · 09 Legal Consultation

08 leans toward automated execution, 09 toward professional knowledge output; the common thread is that both require strong evidence chains (screenshots, case precedents).

## Which Are Suitable for Direct Reuse

**Priority for implementation (small modification effort, clear benefits)**

- **02 Dify Agent Assistant**: The fastest enterprise assistant to get running. AI capabilities are delegated to Dify, and the backend only needs routine CRUD and permissions; a usable version can be delivered within a week. Suitable as the company's first AI application.
- **18 PaperAI Paper Deep Reading**: Document parsing → chunking → vectors → Q&A with citations; this pipeline can be directly adapted into contract review, bid document parsing, and policy Q&A, making it the most broadly applicable one.
- **01 E-commerce Customer Service**: The three-stage routing of intent → sentiment → human handoff can be reused for after-sales, government services, and internal IT support by swapping the knowledge base. The RAG knowledge base management module can be extracted independently.
- **05 Reimbursement Review**: Directly aligned with corporate finance scenarios. The layered design of "rules first, model second" is worth copying to prevent the model from making errors on hard metrics like amounts and invoices.

**Usable after modification (requires additional business data or external interfaces)**

- **11 Public Opinion Monitoring**: The monitoring loop is generic, but the collection layer must be rewritten for the target platforms. Suitable for brand/competitor monitoring.
- **13 E-commerce Operations**: The engineering structure of an agent task table plus workflows split into files is good; get one workflow working first, then replicate.
- **04 Paper Writing**: The skeleton can be adapted into a proposal, report, or bid document generator by simply replacing the chapter templates and prompts.
- **06 Livestream Scripts**: The structure of intent → strategy template table is lightweight and can be used for real-time customer service assistance; however, integrating the danmaku source is the main workload.
- **03 Financial Analysis**: The multi-agent orchestration and hybrid retrieval are worth learning from, but real market data and financial data sources are required.

**Mainly for reference (not recommended for direct implementation)**

- **08 Game Testing**: Depends on specific clients and image recognition; environment adaptation costs are high.
- **07 / 10 / 12 Health-related**: Engineering is not difficult, but there are medical compliance and liability boundary issues; 10 and 12 overlap in positioning, so pick one.
- **09 Legal Consultation**: High professional accuracy requirements; requires a real case base and legal review.
- **14 / 16 Life Services**: Consumer-facing scenarios with weak relevance to the company's core business, but the LangGraph orchestration approach is worth studying.
- **15 Wealth Management**: Involves advisory qualifications and compliance; not recommended to touch in the short term.
- **17 Interview Simulation**: The most lightweight; can be quickly tried as an internal training tool, but commercial value is limited.

## Technical Commonalities

The 18 projects are highly isomorphic, and a common scaffold can be extracted:

- **Frontend/Backend**: Vue 3 + TypeScript + Vite + Element Plus / Arco Design; FastAPI + SQLAlchemy + Pydantic
- **Agent Orchestration**: Primarily LangGraph (state definition + nodes + conditional edges + graph construction); a few use ReAct or custom orchestrators
- **RAG**: Primarily ChromaDB, with Milvus in production; the combination of vector retrieval + reranking + hybrid retrieval appears repeatedly
- **Storage**: MySQL / PostgreSQL + Redis; SQLite is commonly used during prototyping
- **Deployment**: Docker Compose + Nginx, some with frontend/backend Dockerfiles

In other words, mastering **a single template of LangGraph + RAG + FastAPI + Vue**, paired with domain knowledge bases and prompts, can cover the vast majority of projects here. What truly sets projects apart is not the architecture, but the quality of each domain's knowledge base and the details of business rules.

## Original Materials

The `originals/` directory contains all 18 original PDFs, plus a chart of AI job market trends and hot directions. The Markdown in this project consists of reading notes for quick reference and selection; for specific implementation details, please refer to the originals.

## Reusable Skills Library (`skills/`)

Contains **54** general-purpose and domain skill directories consolidated for cross-project reuse (spanning software engineering workflows, TDD/debugging/code review, frontend & design systems, MCP & web scraping, document/media tooling, and domain assistants). Each skill directory provides a `SKILL.md` entry point along with any supporting scripts or references.

## Open-Source Agent Project Catalog (`catalog/`)

A structured index and reference archive for **165** open-source Agent projects, tools, and resource repositories (kept separate from the 18 `projects/` playbooks above):

- [`catalog/manifest.json`](catalog/manifest.json) — Machine-readable catalog indexing **165** open-source projects (upstream URLs, types, categories, and storage modes)
- [`catalog/PROJECTS.md`](catalog/PROJECTS.md) & [`catalog/CATEGORIES.md`](catalog/CATEGORIES.md) — Master project table and category classification guide
- [`catalog/projects/`](catalog/projects/) — **103** individual project quick-reference directories (`README.md` per project)
- [`catalog/categories/`](catalog/categories/) — **4** category index files (`ai.md`, `browsers.md`, `life-tech.md`, `resources.md`)
- [`catalog/docs/`](catalog/docs/) — **22** deep-dive reading notes and technical reference documents