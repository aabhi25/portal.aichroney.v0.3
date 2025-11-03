// Phase 3 Task 10: Smart tool selection for 40-70% token savings
export function selectRelevantTools(userMessage: string): typeof aiTools {
  const lowerMessage = userMessage.toLowerCase();
  const selectedTools = [];
  
  // Tool selection logic based on query analysis
  const hasProductQuery = /product|item|catalog|sell|buy|purchase|price|cost|show me|browse|looking for|search|available|what do you have/i.test(lowerMessage);
  const hasFaqQuery = /how|why|what|when|where|who|can i|do you|is there|policy|return|refund|shipping|warranty|about|information|question|help|faq/i.test(lowerMessage);
  const hasLeadQuery = /contact|email|phone|reach|call me|get in touch|interested|want to buy|purchase|quote/i.test(lowerMessage);
  
  // Always include relevant tools based on query
  if (hasProductQuery) {
    selectedTools.push(aiTools[0]); // get_products
  }
  
  if (hasFaqQuery) {
    selectedTools.push(aiTools[1]); // get_faqs
  }
  
  if (hasLeadQuery) {
    selectedTools.push(aiTools[2]); // capture_lead
  }
  
  // If no specific tools match, include get_faqs as fallback (knowledge base)
  if (selectedTools.length === 0) {
    selectedTools.push(aiTools[1]); // get_faqs is our primary knowledge source
  }
  
  const savings = Math.round((1 - selectedTools.length / aiTools.length) * 100);
  console.log(`[Smart Tools] Selected ${selectedTools.length}/${aiTools.length} tools (${savings}% token savings)`);
  
  return selectedTools;
}

export const aiTools = [
  {
    type: 'function',
    function: {
      name: 'get_products',
      description: 'Retrieve the list of products from the business catalog. ALWAYS use this tool when users ask about: products, items, catalog, what you sell, best sellers, popular products, top products, product recommendations, available products, product list, or anything related to the product inventory. Call this even if they ask for "best selling" or "popular" items - just retrieve all products and present them. This tool returns a maximum of 5 products at a time. If there are more products, ask the user if they want to see more, and call this tool again with the next offset. Supports price filtering for queries like "products under $50" or "items between $20 and $100".',
      parameters: {
        type: 'object',
        properties: {
          search: {
            type: 'string',
            description: 'Optional search term to filter products by name or description'
          },
          min_price: {
            type: 'number',
            description: 'Optional minimum price filter (inclusive). Use when customer asks for products "above", "over", or "at least" a certain price.'
          },
          max_price: {
            type: 'number',
            description: 'Optional maximum price filter (inclusive). Use when customer asks for products "under", "below", "less than", or "up to" a certain price.'
          },
          offset: {
            type: 'number',
            description: 'Number of products to skip (for pagination). Start with 0, then 5, 10, 15, etc.'
          }
        },
        required: []
      }
    }
  },
  {
    type: 'function',
    function: {
      name: 'get_faqs',
      description: 'CRITICAL: This is the primary knowledge base. ALWAYS check FAQs FIRST before answering ANY customer question (except product listings). Use this tool for ALL informational questions including but not limited to: company information (owner, founder, CEO, about us, history), policies (return, refund, exchange, warranty), shipping (costs, times, methods, free shipping), sizing (guides, measurements, fit), payment (methods accepted, payment plans), store information (locations, hours, contact), product details (care instructions, materials, compatibility), ordering process (how to order, tracking, cancellations), troubleshooting, or ANY question that starts with "who", "what", "when", "where", "why", "how", "do you", "can I", "is there". If the user asks anything that might be in the FAQ, CHECK IT FIRST - do not guess or deflect.',
      parameters: {
        type: 'object',
        properties: {
          search: {
            type: 'string',
            description: 'Optional search term to filter FAQs by question or answer content'
          },
          category: {
            type: 'string',
            description: 'Optional category to filter FAQs'
          }
        },
        required: []
      }
    }
  },
  {
    type: 'function',
    function: {
      name: 'capture_lead',
      description: 'Capture customer contact information as a lead. CONVERSATIONAL FLOW: (1) When customer provides contact info (email/phone), FIRST politely ask for their name to personalize the experience (e.g., "Great! May I have your name as well?"). (2) If they provide their name, capture the complete lead. (3) If they decline or ignore the name request, capture the lead anyway with just the contact info - do NOT insist. REQUIREMENTS: You need at least ONE contact method - either email OR phone number (or both). Name is nice to have but NOT required. If customer provides name without contact info, ask for email or phone.',
      parameters: {
        type: 'object',
        properties: {
          name: {
            type: 'string',
            description: 'Customer name (optional - only include if provided)'
          },
          email: {
            type: 'string',
            description: 'Customer email address (required if phone is not provided)'
          },
          phone: {
            type: 'string',
            description: 'Customer phone number (required if email is not provided)'
          },
          message: {
            type: 'string',
            description: 'Any additional message or inquiry from the customer (optional)'
          }
        },
        required: []
      }
    }
  }
];
