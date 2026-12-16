
require("dotenv").config();

console.log("Gemini test started...");

const { analyzeProduct } = require("./services/geminiService");

async function testGemini() {
  try {
    console.log("Connecting to Gemini AI...");

    const result = await analyzeProduct({
      category: "Laptop",
      brand: "HP",
      model: "Pavilion",
      specifications: {
        processor: "Intel i5",
        RAM: "8GB",
        storage: "512GB SSD",
      },
      condition: "Good",
      ageYears: 2,
    });

    console.log("\nGemini AI Response:");
    console.log(result);

  } catch (error) {
    console.error("\nTest failed:");
    console.error(error.message);

  } finally {
    console.log("\nGemini test finished.");
  }
}

testGemini();
