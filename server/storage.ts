import { 
  type UserPreferences, 
  type InsertUserPreferences,
  type SortingStatistics,
  type InsertSortingStatistics,
  userPreferences,
  sortingStatistics
} from "@shared/schema";
import { neon } from "@neondatabase/serverless";
import { drizzle } from "drizzle-orm/neon-http";
import { eq, desc, and, gte, lte, count, sql } from "drizzle-orm";

const dbUrl = process.env.DATABASE_URL;
if (!dbUrl) {
  throw new Error("DATABASE_URL is not set");
}

const client = neon(dbUrl);
export const db = drizzle(client);

export interface IStorage {
  // User Preferences
  getUserPreferences(userId?: string): Promise<UserPreferences | undefined>;
  updateUserPreferences(prefs: InsertUserPreferences): Promise<UserPreferences>;
  
  // Sorting Statistics
  recordSortAction(stat: InsertSortingStatistics): Promise<SortingStatistics>;
  getSortingStatistics(userId?: string, startDate?: Date, endDate?: Date): Promise<SortingStatistics[]>;
  getStatisticsSummary(userId?: string): Promise<{
    totalSorted: number;
    byAction: Record<string, number>;
    byCorner: Record<string, number>;
  }>;
}

export class DBStorage implements IStorage {
  async getUserPreferences(userId: string = "default"): Promise<UserPreferences | undefined> {
    const result = await db.select().from(userPreferences).where(eq(userPreferences.userId, userId)).limit(1);
    return result[0];
  }

  async updateUserPreferences(prefs: InsertUserPreferences): Promise<UserPreferences> {
    const existing = await this.getUserPreferences(prefs.userId || "default");
    
    if (existing) {
      const updated = await db
        .update(userPreferences)
        .set({ ...prefs, updatedAt: new Date() })
        .where(eq(userPreferences.userId, prefs.userId || "default"))
        .returning();
      return updated[0];
    } else {
      const created = await db.insert(userPreferences).values(prefs).returning();
      return created[0];
    }
  }

  async recordSortAction(stat: InsertSortingStatistics): Promise<SortingStatistics> {
    const result = await db.insert(sortingStatistics).values(stat).returning();
    return result[0];
  }

  async getSortingStatistics(
    userId: string = "default", 
    startDate?: Date, 
    endDate?: Date
  ): Promise<SortingStatistics[]> {
    let query = db.select().from(sortingStatistics).where(eq(sortingStatistics.userId, userId));
    
    if (startDate || endDate) {
      const conditions = [eq(sortingStatistics.userId, userId)];
      if (startDate) conditions.push(gte(sortingStatistics.sortedAt, startDate));
      if (endDate) conditions.push(lte(sortingStatistics.sortedAt, endDate));
      query = db.select().from(sortingStatistics).where(and(...conditions));
    }
    
    return query.orderBy(desc(sortingStatistics.sortedAt));
  }

  async getStatisticsSummary(userId: string = "default"): Promise<{
    totalSorted: number;
    byAction: Record<string, number>;
    byCorner: Record<string, number>;
  }> {
    const stats = await db
      .select()
      .from(sortingStatistics)
      .where(eq(sortingStatistics.userId, userId));
    
    const byAction: Record<string, number> = {};
    const byCorner: Record<string, number> = {};
    
    stats.forEach(stat => {
      byAction[stat.action] = (byAction[stat.action] || 0) + 1;
      byCorner[stat.corner] = (byCorner[stat.corner] || 0) + 1;
    });
    
    return {
      totalSorted: stats.length,
      byAction,
      byCorner,
    };
  }
}

export const storage = new DBStorage();
