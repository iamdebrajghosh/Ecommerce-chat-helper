import { MongoClient } from "mongodb"
import "dotenv/config"

// Simplified agent: local MongoDB text search, no external AI
export async function callAgent(client: MongoClient, query: string, thread_id: string) {
  try {
    const db = client.db("inventory_database")
    const collection = db.collection("items")

    const totalCount = await collection.countDocuments()
    if (totalCount === 0) {
      return "Our inventory is currently empty. Please run the seeding script first."
    }

    const results = await collection.find({
      $or: [
        { item_name: { $regex: query, $options: "i" } },
        { item_description: { $regex: query, $options: "i" } },
        { categories: { $regex: query, $options: "i" } },
        { summary: { $regex: query, $options: "i" } }
      ]
    }).limit(10).toArray()

    if (results.length === 0) {
      return `I couldn't find any items matching "${query}". Try a different term.`
    }

    const lines = results.map((doc: any, idx: number) => {
      const price = doc.prices?.sale_price ?? doc.prices?.full_price
      const categories = Array.isArray(doc.categories) ? doc.categories.join(", ") : ""
      return `${idx + 1}. ${doc.item_name} - $${price} (${categories})`
    })

    return `Here are some items related to "${query}":\n` + lines.join("\n")
  } catch (error: any) {
    console.error("Error in callAgent:", error)
    return "Sorry, something went wrong while searching the inventory."
  }
}