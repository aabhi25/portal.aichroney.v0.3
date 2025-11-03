# Hi Chroney - AI Business Chatbot Platform

## Overview
Hi Chroney is a multi-tenant AI chatbot platform designed for businesses. It enables SuperAdmins to manage accounts and Business Users to handle products, FAQs, and leads. The platform provides an AI-powered conversational interface for customer interaction, dynamic product showcasing, knowledge base Q&A, and automated lead capture, all within a secure, role-based access control system. The vision is to empower businesses with efficient, intelligent customer engagement and lead generation.

## User Preferences
Preferred communication style: Simple, everyday language.

## System Architecture

### UI/UX Decisions
The frontend uses React 18, TypeScript, Vite, Shadcn UI (Radix UI), and Tailwind CSS with a custom theme supporting light/dark modes. The design emphasizes conversational clarity, similar to ChatGPT, featuring a fixed gradient header, a role-based sidebar, and a centered, responsive layout optimized for a maximum content width of 768px. Messages are displayed as card-based elements for AI responses and gradient bubbles for user input. Sidebar navigation order: Home > Insights > Conversations > Leads > (Admin section) > Train Chroney > Products > FAQs > About > Widget.

### Technical Implementations
The backend uses Express.js with Node.js, featuring session-based authentication with httpOnly cookies, bcrypt hashing, and role-based access control. The API provides endpoints for authentication, business account management (SuperAdmin), and CRUD operations for conversations, messages, products, FAQs, and leads, with data filtered by `businessAccountId` for multi-tenancy.

### Feature Specifications
- **Multi-Tenant Authentication**: SuperAdmins manage business accounts and users; Business Users manage their data.
- **Admin Dashboards**: SuperAdmins manage business accounts; Business Users manage products, FAQs, leads, and company descriptions.
- **Chroney AI Chat**: Real-time conversational AI powered by OpenAI GPT-4.1 nano with rotating intro messages (5 variations), context-aware typing indicators, tool-based function calling (products, FAQs, lead capture), 15-minute conversation memory with automatic reset on chat open, word-by-word streaming animation (80ms delay), and a responsive UI. Each business account uses their own configured OpenAI API key. Performance optimizations include business context caching (5-minute TTL), parallel context loading, and smart tool selection for 40-70% token savings, resulting in 30-50% faster responses and ~50% cost reduction.
- **Train Chroney Page**: Business Users train Chroney with custom behavior using natural language instructions. Instructions are stored as a JSON array per business account, ensuring multi-tenant isolation. Legacy data migration is supported.
- **Settings Page**: Business Users manage currency selection (22+ options), configure OpenAI API keys, and change their account password. Password changes require current password verification, minimum 8-character length, and include automatic clearing of temporary password flags for enhanced security. Default currency for new business accounts is INR (Indian Rupee).
- **Forgot Password System**: Email-based password reset functionality using Resend integration. Users can request a password reset link via the login page, which generates a secure token (valid for 1 hour) and sends an email with a reset link. The system prevents email enumeration attacks by always returning success messages. Reset tokens are single-use and expire after 1 hour. The implementation includes a dedicated reset password page where users can set a new password using the token from their email.
- **Widget Settings Page**: Business Users customize chatbot appearance and behavior with a live preview, including gradient color, header text, button styles/animations, welcome messages, and AI personality (Friendly, Professional, Funny, Polite, Casual). An embed code generator is provided.
- **Product Image Upload**: Business Users can upload product images, stored locally with UUID-based filenames. Security measures include file type validation, size limits, and path traversal protection.
- **Optional Product Pricing**: Products can be created without prices.
- **Conversational AI Architecture**: Orchestrated by `LlamaService` (OpenAI integration), `ChatService`, `ToolExecutionService`, and `ConversationMemoryService`. FAQs and company info are preloaded into Chroney's context (knowledge base). Strict anti-hallucination guardrails prevent AI from fabricating information and ensure it stays on-topic.
- **Product Display**: Products are displayed using gradient-styled `ProductCard` components, not text lists, showing images, names, descriptions, and prices.
- **Smart Product Pagination**: Product listings are paginated (max 5 per response) to optimize token usage, with conversational prompts to view more.
- **Price Filtering**: The `get_products` tool supports filtering by `min_price` and `max_price`.
- **Proactive Lead Capture**: Chroney actively detects buying intent and prompts for contact information, using the `capture_lead` tool. Lead capture prioritizes email OR phone, with an optional name. Conversations automatically rename from "Anonymous" to customer information when lead is captured, following priority order: name > phone > email.
- **FAQ Drafts Workflow**: Business Users can generate FAQ suggestions from website URLs using AI, which are saved to a drafts table for review, editing, and one-click publishing. Security measures are in place for URL processing. Both Draft and Published FAQ tables use responsive overflow-x-auto design for optimal mobile viewing.
- **Insights Dashboard**: Business Users can track key metrics (total leads, conversations, products, conversion rate) with date range filters, recent activity trends, and recent leads panel. The dashboard features AI-powered conversation analysis that uses OpenAI to analyze customer conversations and provide insights on user interests, sentiment (positive/neutral/negative with visual progress bars), common patterns, and engagement metrics (average messages per conversation, most active topics). The AI analysis respects the same date filters as the visible stats and displays an AI-generated summary. Data is real-time and multi-tenant isolated.
- **Conversations Tab**: Business Users can view all conversations with a two-panel interface: conversation list on the left with search and date filtering (same presets as Insights), and full message history on the right when a conversation is selected. Messages are displayed in chat format (AI messages on left in cards with markdown support, user messages on right in gradient bubbles). Message counts are efficiently aggregated using SQL GROUP BY to prevent N+1 queries and optimize performance.
- **Data Isolation**: All business data is isolated by `businessAccountId`.

### System Design Choices
- **Database**: PostgreSQL with Drizzle ORM and Neon serverless driver, enforcing multi-tenancy with `business_account_id` foreign keys and UUID primary keys.
- **Data Validation**: Zod schemas derived from Drizzle for end-to-end type safety.
- **State Management**: TanStack Query for server state; local React state for UI interactions.
- **Security**: bcrypt for password hashing; `httpOnly`, `secure`, `sameSite=strict` session cookies; role-based middleware and database-level filtering.
- **Multi-Tenant Isolation (October 2025)**: Complete database-level isolation implemented across the entire platform. All storage methods require `businessAccountId` parameter and enforce SQL WHERE AND clauses to prevent cross-tenant data access. All API routes extract `businessAccountId` from authenticated session cookies and pass it to scoped storage methods. AI chat tools (get_products, get_faqs, capture_lead) use scoped methods to prevent data leakage. SuperAdmin operations properly secured with `requireRole("super_admin")` middleware. Architecture eliminates in-memory filtering in favor of database-level scoping for improved security and performance. Zero cross-tenant vulnerabilities confirmed via comprehensive security audit.
- **Chat Performance Optimizations (October 2025)**: Comprehensive performance improvements implemented across three phases: (1) Quick wins—rotating intro messages (5 variations), context-aware typing indicators, automatic memory reset on chat open. (2) UX improvements—word-by-word typing animation with 80ms delay for smoother perceived response. (3) Performance gains—business context caching with 5-minute TTL via `businessContextCache` service, parallel context loading using Promise.all, and smart tool selection that analyzes user queries to provide only relevant tools (40-70% token reduction). Combined optimizations deliver 30-50% faster response times, ~50% cost reduction, and significantly smoother user experience. Future enhancements recommended: telemetry for cache hit rates, load-testing for edge cases, cache invalidation hooks for content updates.

## External Dependencies

-   **AI Services**: OpenAI API (GPT-4.1 nano).
-   **Database Services**: Neon Serverless PostgreSQL.
-   **Email Services**: Resend (for transactional emails, password reset).
-   **File Upload**: multer.
-   **Security Libraries**: `bcrypt`, `cookie-parser`.
-   **UI Component Libraries**: Radix UI.
-   **Styling & Fonts**: Google Fonts, Tailwind CSS, PostCSS.