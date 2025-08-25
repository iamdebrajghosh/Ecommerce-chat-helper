// Import MongoDB client for database connection
import { MongoClient } from "mongodb"
// Import Zod for data schema validation and type safety
import { z } from "zod"
// Load environment variables from .env file (API keys, connection strings)
import "dotenv/config"

// Create MongoDB client instance using connection string from environment variables
const client = new MongoClient(process.env.MONGODB_ATLAS_URI as string)

// Define schema for furniture item structure using Zod validation
const itemSchema = z.object({
  item_id: z.string(),                    // Unique identifier for the item
  item_name: z.string(),                  // Name of the furniture item
  item_description: z.string(),           // Detailed description of the item
  brand: z.string(),                      // Brand/manufacturer name
  manufacturer_address: z.object({        // Nested object for manufacturer location
    street: z.string(),                   // Street address
    city: z.string(),                     // City name
    state: z.string(),                    // State/province
    postal_code: z.string(),              // ZIP/postal code
    country: z.string(),                  // Country name
  }),
  prices: z.object({                      // Nested object for pricing information
    full_price: z.number(),               // Regular price
    sale_price: z.number(),               // Discounted price
  }),
  categories: z.array(z.string()),        // Array of category tags
  user_reviews: z.array(                  // Array of customer reviews
    z.object({
      review_date: z.string(),            // Date of review
      rating: z.number(),                 // Numerical rating (1-5)
      comment: z.string(),                // Review text comment
    })
  ),
  notes: z.string(),                      // Additional notes about the item
})

// Create TypeScript type from Zod schema for type safety
type Item = z.infer<typeof itemSchema>

// Function to create database and collection before seeding
async function setupDatabaseAndCollection(): Promise<void> {
  console.log("Setting up database and collection...")
  
  // Get reference to the inventory_database database
  const db = client.db("inventory_database")
  
  // Create the items collection if it doesn't exist
  const collections = await db.listCollections({ name: "items" }).toArray()
  
  if (collections.length === 0) {
    await db.createCollection("items")
    console.log("Created 'items' collection in 'inventory_database' database")
  } else {
    console.log("'items' collection already exists in 'inventory_database' database")
  }
}

// Function to create vector search index
async function createVectorSearchIndex(): Promise<void> {
  try {
    const db = client.db("inventory_database")
    const collection = db.collection("items")
    await collection.dropIndexes()
    const vectorSearchIdx = {
      name: "vector_index",
      type: "vectorSearch",
      definition: {
        "fields": [
          {
            "type": "vector",
            "path": "embedding",
            "numDimensions": 768,
            "similarity": "cosine"
          }
        ]
      }
    }
    console.log("Creating vector search index...")
    await collection.createSearchIndex(vectorSearchIdx);

    console.log("Successfully created vector search index");
  } catch (e) {
    console.error('Failed to create vector search index:', e);
  }
}

// Function to generate synthetic furniture data locally
function generateSyntheticData(): Item[] {
  const furnitureItems: Item[] = [
    {
      item_id: "FURN001",
      item_name: "Modern Leather Sofa",
      item_description: "Contemporary 3-seater leather sofa with clean lines and premium upholstery",
      brand: "Urban Comfort",
      manufacturer_address: {
        street: "123 Furniture Lane",
        city: "Chicago",
        state: "IL",
        postal_code: "60601",
        country: "USA"
      },
      prices: {
        full_price: 1299.99,
        sale_price: 999.99
      },
      categories: ["Living Room", "Sofa", "Leather", "Modern"],
      user_reviews: [
        {
          review_date: "2024-01-15",
          rating: 5,
          comment: "Excellent quality and very comfortable!"
        },
        {
          review_date: "2024-01-20",
          rating: 4,
          comment: "Great sofa, delivery was perfect"
        }
      ],
      notes: "Available in black, brown, and gray leather options"
    },
    {
      item_id: "FURN002",
      item_name: "Rustic Wooden Dining Table",
      item_description: "Solid oak dining table with traditional craftsmanship and natural finish",
      brand: "Heritage Woodworks",
      manufacturer_address: {
        street: "456 Oak Street",
        city: "Portland",
        state: "OR",
        postal_code: "97201",
        country: "USA"
      },
      prices: {
        full_price: 899.99,
        sale_price: 749.99
      },
      categories: ["Dining Room", "Table", "Wood", "Traditional"],
      user_reviews: [
        {
          review_date: "2024-01-10",
          rating: 5,
          comment: "Beautiful craftsmanship, exactly as described"
        }
      ],
      notes: "Seats 6-8 people, includes matching chairs"
    },
    {
      item_id: "FURN003",
      item_name: "Ergonomic Office Chair",
      item_description: "High-back ergonomic office chair with adjustable features and mesh back",
      brand: "WorkWell",
      manufacturer_address: {
        street: "789 Business Blvd",
        city: "Austin",
        state: "TX",
        postal_code: "73301",
        country: "USA"
      },
      prices: {
        full_price: 599.99,
        sale_price: 449.99
      },
      categories: ["Office", "Chair", "Ergonomic", "Mesh"],
      user_reviews: [
        {
          review_date: "2024-01-18",
          rating: 4,
          comment: "Great for long work hours, very adjustable"
        }
      ],
      notes: "Available in black, gray, and blue mesh options"
    },
    {
      item_id: "FURN004",
      item_name: "Queen Platform Bed Frame",
      item_description: "Minimalist platform bed frame with upholstered headboard and LED lighting",
      brand: "SleepStyle",
      manufacturer_address: {
        street: "321 Dream Street",
        city: "Los Angeles",
        state: "CA",
        postal_code: "90001",
        country: "USA"
      },
      prices: {
        full_price: 799.99,
        sale_price: 649.99
      },
      categories: ["Bedroom", "Bed Frame", "Platform", "Modern"],
      user_reviews: [
        {
          review_date: "2024-01-12",
          rating: 5,
          comment: "Love the built-in lighting feature!"
        }
      ],
      notes: "Includes USB charging ports and under-bed storage"
    },
    {
      item_id: "FURN005",
      item_name: "Industrial Bookshelf",
      item_description: "Metal and wood bookshelf with industrial design and adjustable shelves",
      brand: "Industrial Home",
      manufacturer_address: {
        street: "654 Metal Works Road",
        city: "Detroit",
        state: "MI",
        postal_code: "48201",
        country: "USA"
      },
      prices: {
        full_price: 399.99,
        sale_price: 299.99
      },
      categories: ["Storage", "Bookshelf", "Industrial", "Metal"],
      user_reviews: [
        {
          review_date: "2024-01-25",
          rating: 4,
          comment: "Sturdy construction, perfect for my home office"
        }
      ],
      notes: "Available in black metal with walnut or oak wood accents"
    }
  ];

  return furnitureItems;
}

// Function to create a searchable text summary from furniture item data
async function createItemSummary(item: Item): Promise<string> {
  // Return Promise for async compatibility (though this function is synchronous)
  return new Promise((resolve) => {
    // Extract manufacturer country information
    const manufacturerDetails = `Made in ${item.manufacturer_address.country}`
    // Join all categories into comma-separated string
    const categories = item.categories.join(", ")
    // Convert user reviews array into readable text format
    const userReviews = item.user_reviews
      .map(
        (review) =>
          `Rated ${review.rating} on ${review.review_date}: ${review.comment}`
      )
      .join(" ")  // Join multiple reviews with spaces
    // Create basic item information string
    const basicInfo = `${item.item_name} ${item.item_description} from the brand ${item.brand}`
    // Format pricing information
    const price = `At full price it costs: ${item.prices.full_price} USD, On sale it costs: ${item.prices.sale_price} USD`
    // Get additional notes
    const notes = item.notes

    // Combine all information into comprehensive summary for vector search
    const summary = `${basicInfo}. Manufacturer: ${manufacturerDetails}. Categories: ${categories}. Reviews: ${userReviews}. Price: ${price}. Notes: ${notes}`

    // Resolve promise with complete summary
    resolve(summary)
  })
}

// Main function to populate database with synthetic furniture data
async function seedDatabase(): Promise<void> {
  try {
    // Establish connection to MongoDB Atlas
    await client.connect()
    // Ping database to verify connection works
    await client.db("admin").command({ ping: 1 })
    // Log successful connection
    console.log("You successfully connected to MongoDB!")

    // Setup database and collection
    await setupDatabaseAndCollection()
    
    // Create vector search index
    await createVectorSearchIndex()

    // Get reference to specific database
    const db = client.db("inventory_database")
    // Get reference to items collection
    const collection = db.collection("items")

    // Clear existing data from collection (fresh start)
    await collection.deleteMany({})
    console.log("Cleared existing data from items collection")
    
    // Generate new synthetic furniture data locally
    const syntheticData = generateSyntheticData()
    console.log(`Generated ${syntheticData.length} synthetic furniture items`)

    // Process each item: create summary and prepare for storage
    const recordsWithSummaries = await Promise.all(
      syntheticData.map(async (record) => ({
        pageContent: await createItemSummary(record),  // Create searchable summary
        metadata: {...record},                         // Preserve original item data
      }))
    )
    
    // Store each record in MongoDB (without vector embeddings for now)
    for (const record of recordsWithSummaries) {
      // Store the record directly in the collection
      await collection.insertOne({
        ...record.metadata,
        summary: record.pageContent,
        created_at: new Date()
      })

      // Log progress for each successfully processed item
      console.log("Successfully processed & saved record:", record.metadata.item_id)
    }

    // Log completion of entire seeding process
    console.log("Database seeding completed successfully!")

  } catch (error) {
    // Log any errors that occur during database seeding
    console.error("Error seeding database:", error)
  } finally {
    // Always close database connection when finished (cleanup)
    await client.close()
  }
}

// Execute the database seeding function and handle any errors
seedDatabase().catch(console.error)