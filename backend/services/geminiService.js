
const { GoogleGenAI } = require("@google/genai");
const MarketReference = require("../models/MarketReference");

const ai = new GoogleGenAI({
    apiKey: process.env.GEMINI_API_KEY,
});

async function analyzeProduct(productDetails) {
    if (!process.env.GEMINI_API_KEY) {
        throw new Error("GEMINI_API_KEY is missing in .env file");
    }

    try {
        console.log("Fetching product reference data...");

        const references = await MarketReference.find({
            category: productDetails.category
        });

        const matchingReferences = references.filter((item) => {
            const brandMatch =
                item.brand?.toLowerCase() ===
                productDetails.brand?.toLowerCase();

            const modelMatch =
                !productDetails.model ||
                item.model?.toLowerCase().includes(
                    productDetails.model.toLowerCase()
                ) ||
                productDetails.model.toLowerCase().includes(
                    item.model?.toLowerCase()
                );

            return brandMatch && modelMatch;
        });

        console.log(
            "Matching reference records:",
            matchingReferences.length
        );

        const referenceData = matchingReferences.map((item) => ({
            brand: item.brand,
            model: item.model,
            condition: item.condition,
            newOnlinePrice: item.newOnlinePrice,
            usedResaleEstimate: item.usedResaleEstimate,
            currency: item.currency,
            dataStatus: item.dataStatus,
            source: item.source,
            lastUpdated: item.lastUpdated
        }));

        const prompt = `
You are an electronics product analysis assistant for BidBud.

PRODUCT DETAILS:
${JSON.stringify(productDetails, null, 2)}

DATABASE REFERENCE DATA:
${JSON.stringify(referenceData, null, 2)}

Analyze this product and provide:

1. Product specification assessment.
2. Condition and age assessment.
3. Suggested starting bid in Indian Rupees.
4. Short explanation for your recommendation.
5. Comparison with the available new online price.
6. Comparison with the used resale estimate, if available.

IMPORTANT RULES:
- Match the product brand and model carefully.
- Use database reference data only when a matching record exists.
- Keep new online price and used resale estimate separate.
- For used products, consider the used resale estimate.
- For new products, consider the new online price.
- Clearly label the AI suggested starting bid as an AI estimate.
- Clearly mention if reference data is demo/sample data.
- Never claim demo data is a verified live market price.
- Do not invent missing product details.
- If no matching reference exists, mention that no matching database reference was found.
- Use simple English.
`;

        console.log("Connecting to Gemini AI...");

        const response = await ai.interactions.create({
            model: "gemini-3.5-flash-lite",
            input: prompt,
            store: false,
        });

        if (!response.output_text) {
            throw new Error("Gemini returned an empty response.");
        }

        console.log("Gemini response received.");

        return response.output_text;

    } catch (error) {
        console.error("Gemini AI Error:", error);
        console.error("Error message:", error.message);
        console.error("Error cause:", error.cause);
        console.error("Error stack:", error.stack);

        throw error;
    }
}

module.exports = { analyzeProduct };
