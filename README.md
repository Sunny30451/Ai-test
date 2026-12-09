# Ai-test

## 2 Prompts - Ein Datenbank-Modell & ein CRUD-Interface 

 ### Prompt 1
Erstelle ein Datenbank-Modell für die Verwaltung von GitHub-Accounts und den darin befindlichen Repositories.  Nutzer ,kann"n" Accounts verwalten. Die Entitäten sind entsprechend der  durch GitHubs Daten-Struktur zu modellieren. .Repository, Branch, Commit,

 ### Prompt 2
Erstelle ein CRUD-Interface zur Nutzung der beschriebenen Datenbank.

-- # Platform: Skill-Hub
-- # Envoirnment: Skill-Runner 

Die Modelle und der Skill - "ohne Harness" 
 - ### Skill: Datenbank (spezialisierter Fachskill aus Wissenschaft-Skill-Atlas [included-skills/datenbanken/])
 - ### Modelle (Ollama - Cloud)

| Modell-Tag / Name | Anbieter / Entwickler | Fähigkeiten & Besonderheiten | Kontextfenster |
|-------------------|----------------------|------------------------------|----------------|
| deepseek-v4.1-flash | DeepSeek | Vision, Tools, Thinking; optimiert für hohe Geschwindigkeit | 1M |
| deepseek-v4-pro | DeepSeek | Flaggschiff-Modell für komplexes Reasoning (gelistet auf Ollama TPS) | — |
| glm-5.4 | Z.ai | Vision, Tools, Thinking; neues Flaggschiff (Loop Transformer) | 1M |
| glm-5.3 | Z.ai | Tools, Thinking; optimiert für Coding & agentische Aufgaben | 1M |
| glm-5.3-flash | Z.ai | Vision, Tools, Thinking; multimodal (18B aktive Parameter) | 1M |
| glm-5.2 | Z.ai | Tools, Thinking; ausgelegt für langfristige Aufgaben | 1M |
| kimi-k3.1-pro | Moonshot AI | Vision, Tools, Thinking; 3T-Klasse, multimodal, Coding & 3D | 1M |
| kimi-k3 | Moonshot AI | Vision, Tools, Thinking; multimodales Agenten-Modell | 1M |
| kimi-k2.7-code / kimi-k2.6 | Moonshot AI | Spezialisiert auf Coding & agentische Workflows (via Ollama TPS) | — |
| minimax-m3.1-flash | MiniMax | Vision, Tools, Thinking; schnelles Modell für Computer Use & Code | 976K |
| minimax-m3 | MiniMax | Vision, Tools, Thinking; Coding & agentische Aufgaben | 500K |
| mimo-v2.6-pro | Xiaomi | Vision, Tools, Thinking; 1.02T Gesamtparameter (42B aktiv), omnimodal | 1M |
| mimo-v2.6-flash | Xiaomi | Vision, Tools, Thinking; 309B Gesamtparameter (15B aktiv), omnimodal | 1M |
| mistral-large-4 | Mistral AI | Vision, Tools, Thinking; MoE-Modell (52B von 1.05T aktiv) | 1M |
| gemma4 (31b, 26b, 12b, e4b, e2b) | Google | Vision, Tools, Thinking, Audio; Allround- & Reasoning-Modell | 256K |
| nemotron-3-super | NVIDIA | Tools, Thinking; 120B MoE (12B aktiv) für Multi-Agent-Systeme | 256K |
| nemotron-3-ultra | NVIDIA | Großes Reasoning- & Agenten-Modell (gelistet auf Ollama TPS) | — |
| ergo | Amazon | Tools, Thinking; Frontier-Modell für Softwareentwicklung | 1M |
| hy4 | Tencent | Vision, Tools, Thinking; 770B Parameter, Bild- & Videoverständnis | 1M |
| beam | Reflection | Tools, Thinking; token-effizientes Reasoning & Tool-Use | 1M |
| inkling-2-small | — | Vision, Tools, Thinking; 594B MoE (17B aktiv) für Coding & Wissen | 1M |
| muse-spark-open | — | Vision, Tools, Thinking; 816B Parameter (42B aktiv), Coding & Agenten | 1M |
| clef (27b) | Cloudflare | Vision, Decision; 27B-Modell für strukturierte Entscheidungen | 64K |
| gpt-oss (120b, 20b) | OpenAI (Open-Weight) | Schnelle Text- & Coding-Modelle (gelistet auf Ollama TPS) | — |
