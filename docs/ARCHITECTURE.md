# System Architecture

Place X is built on a decoupled, API-driven architecture utilizing modern TypeScript and Python ecosystems.

```mermaid
graph TD
    Client[Web Browser / React SPA]
    
    subgraph Frontend Stack
        Router[React Router]
        State[TanStack Query]
        UI[Tailwind + Lucide + DnD]
    end
    
    subgraph Backend API [FastAPI]
        Auth[OAuth2 / Passlib]
        RouterAPI[API Routers]
        Services[Business Logic Layer]
        Storage[Storage Providers]
    end
    
    subgraph Data Layer
        DB[(MongoDB Atlas)]
    end
    
    subgraph External Services
        AI[Google GenAI / Gemini 2.5]
    end

    Client --> Router
    Router --> State
    State --> UI
    State <-->|REST over HTTPS| RouterAPI
    
    RouterAPI --> Auth
    RouterAPI --> Services
    Services --> Storage
    Services <--> DB
    Services <--> AI
```

## Frontend Architecture
The frontend is a strictly typed Single Page Application (SPA) utilizing:
- **React 18 & Vite:** For fast, modular HMR development and optimized production builds.
- **TanStack Query (React Query):** Server state management, providing asynchronous caching, deduplication, and background refetching.
- **React Hook Form & Zod:** Strict client-side validation ensuring no malformed requests hit the backend.
- **Tailwind CSS:** Utility-first styling for a completely custom design system without bloated global CSS.

## Backend Architecture
The backend is a high-performance asynchronous REST API:
- **FastAPI:** Core framework providing automatic Swagger/OpenAPI documentation and structural Pydantic validation.
- **Motor (Async PyMongo):** Non-blocking MongoDB driver allowing the API to scale concurrently.
- **SlowAPI:** In-memory rate limiting layer preventing abuse of authentication and costly AI routes.
- **Repository Pattern:** Abstraction layer separating database queries from route handlers (e.g., `JobRepository`, `ApplicationRepository`).

## Authentication
Stateless **JSON Web Tokens (JWT)** are utilized over the `OAuth2PasswordBearer` spec. Passwords are mathematically secured via `bcrypt` hashing before touching the database.

## AI Layer
A specialized AI Provider interface wraps the Google GenAI SDK. Prompts are strictly constructed on the backend, injecting user context (resumes, job descriptions) into the context window, and utilizing Pydantic schemas to force deterministic, structured JSON output from the LLM.
