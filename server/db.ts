import { asc, eq } from "drizzle-orm";
import { drizzle } from "drizzle-orm/mysql2";
import { InsertInvestorInquiry, InsertPortfolioProject, InsertUser, investorInquiries, marketMetrics, policyMilestones, portfolioProjects, users } from "../drizzle/schema";
import { ENV } from './_core/env';

let _db: ReturnType<typeof drizzle> | null = null;

// Lazily create the drizzle instance so local tooling can run without a DB.
export async function getDb() {
  if (!_db && process.env.DATABASE_URL) {
    try {
      _db = drizzle(process.env.DATABASE_URL);
    } catch (error) {
      console.warn("[Database] Failed to connect:", error);
      _db = null;
    }
  }
  return _db;
}

export async function upsertUser(user: InsertUser): Promise<void> {
  if (!user.openId) {
    throw new Error("User openId is required for upsert");
  }

  const db = await getDb();
  if (!db) {
    console.warn("[Database] Cannot upsert user: database not available");
    return;
  }

  try {
    const values: InsertUser = {
      openId: user.openId,
    };
    const updateSet: Record<string, unknown> = {};

    const textFields = ["name", "email", "loginMethod"] as const;
    type TextField = (typeof textFields)[number];

    const assignNullable = (field: TextField) => {
      const value = user[field];
      if (value === undefined) return;
      const normalized = value ?? null;
      values[field] = normalized;
      updateSet[field] = normalized;
    };

    textFields.forEach(assignNullable);

    if (user.lastSignedIn !== undefined) {
      values.lastSignedIn = user.lastSignedIn;
      updateSet.lastSignedIn = user.lastSignedIn;
    }
    if (user.role !== undefined) {
      values.role = user.role;
      updateSet.role = user.role;
    } else if (user.openId === ENV.ownerOpenId) {
      values.role = 'admin';
      updateSet.role = 'admin';
    }

    if (!values.lastSignedIn) {
      values.lastSignedIn = new Date();
    }

    if (Object.keys(updateSet).length === 0) {
      updateSet.lastSignedIn = new Date();
    }

    await db.insert(users).values(values).onDuplicateKeyUpdate({
      set: updateSet,
    });
  } catch (error) {
    console.error("[Database] Failed to upsert user:", error);
    throw error;
  }
}

export async function getUserByOpenId(openId: string) {
  const db = await getDb();
  if (!db) {
    console.warn("[Database] Cannot get user: database not available");
    return undefined;
  }

  const result = await db.select().from(users).where(eq(users.openId, openId)).limit(1);

  return result.length > 0 ? result[0] : undefined;
}

export async function createInvestorInquiry(inquiry: InsertInvestorInquiry) {
  const db = await getDb();
  if (!db) {
    throw new Error("Investor requests are temporarily unavailable");
  }

  await db.insert(investorInquiries).values(inquiry);
}

export async function getMarketDashboardRecords() {
  const db = await getDb();
  if (!db) {
    throw new Error("Market data is temporarily unavailable");
  }

  const [metrics, milestones] = await Promise.all([
    db.select().from(marketMetrics),
    db.select().from(policyMilestones),
  ]);

  return { metrics, milestones };
}

export async function getPublicPortfolioProjects() {
  const db = await getDb();
  if (!db) {
    throw new Error("Portfolio data is temporarily unavailable");
  }

  return db
    .select()
    .from(portfolioProjects)
    .where(eq(portfolioProjects.isPublic, true))
    .orderBy(asc(portfolioProjects.sortOrder), asc(portfolioProjects.name));
}

export async function getAllPortfolioProjects() {
  const db = await getDb();
  if (!db) {
    throw new Error("Portfolio data is temporarily unavailable");
  }

  return db
    .select()
    .from(portfolioProjects)
    .orderBy(asc(portfolioProjects.sortOrder), asc(portfolioProjects.name));
}

export async function createPortfolioProject(project: InsertPortfolioProject) {
  const db = await getDb();
  if (!db) {
    throw new Error("Portfolio data is temporarily unavailable");
  }

  await db.insert(portfolioProjects).values(project);
}

export async function updatePortfolioProject(id: number, project: Partial<InsertPortfolioProject>) {
  const db = await getDb();
  if (!db) {
    throw new Error("Portfolio data is temporarily unavailable");
  }

  await db.update(portfolioProjects).set(project).where(eq(portfolioProjects.id, id));
}
