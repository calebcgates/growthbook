import Mysql from "back-end/src/integrations/Mysql";

// Mock mysql2/promise
const mockEnd = jest.fn().mockResolvedValue(undefined);
const mockQuery = jest.fn();
const mockCreateConnection = jest.fn().mockResolvedValue({
  query: mockQuery,
  end: mockEnd,
});

jest.mock("mysql2/promise", () => ({
  createConnection: (...args: unknown[]) => mockCreateConnection(...args),
}));

// Mock decryptDataSourceParams to return test params
jest.mock("back-end/src/services/datasource", () => ({
  decryptDataSourceParams: () => ({
    host: "localhost",
    port: 3306,
    user: "test",
    password: "test",
    database: "testdb",
  }),
}));

describe("Mysql integration", () => {
  let integration: Mysql;

  beforeEach(() => {
    jest.clearAllMocks();
    // @ts-expect-error -- context/datasource not needed for this unit test
    integration = new Mysql("", {});
    integration.setParams("encrypted");
  });

  it("closes the connection after a successful query", async () => {
    mockQuery.mockResolvedValue([[{ id: 1 }]]);

    const result = await integration.runQuery("SELECT 1");

    expect(result.rows).toEqual([{ id: 1 }]);
    expect(mockEnd).toHaveBeenCalledTimes(1);
  });

  it("closes the connection even when the query fails", async () => {
    mockQuery.mockRejectedValue(new Error("ER_PARSE_ERROR"));

    await expect(integration.runQuery("INVALID SQL")).rejects.toThrow(
      "ER_PARSE_ERROR",
    );
    expect(mockEnd).toHaveBeenCalledTimes(1);
  });
});
