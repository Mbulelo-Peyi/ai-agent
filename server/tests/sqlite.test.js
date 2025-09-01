import { querySQLite, getSQLiteSchema } from "../tools/sqlite.js";
import fs from "fs";

describe("SQLite tools", () => {
  const testDb = "test.db";

  beforeAll(() => {
    if (!fs.existsSync(`data/sqlite/${testDb}`)) {
      // create a simple test db
      fs.writeFileSync(`data/sqlite/${testDb}`, "");
    }
  });

  it("returns schema string", async () => {
    const schema = await getSQLiteSchema(testDb);
    expect(typeof schema).toBe("string");
  });

  it("queries SQLite database", async () => {
    const sql = "SELECT 1 as result";
    const result = await querySQLite(testDb, sql);
    expect(result).toBeDefined();
  });
});
