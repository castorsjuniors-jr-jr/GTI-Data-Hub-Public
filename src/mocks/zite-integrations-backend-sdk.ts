type EndpointConfig<TInput = any, TOutput = any> = {
  description?: string;
  inputSchema?: unknown;
  outputSchema?: unknown;
  execute?: (args: { input: TInput }) => Promise<TOutput> | TOutput;
};

const inMemoryRows: Array<Record<string, unknown> & { id: number }> = [];

export function createEndpoint<TInput = any, TOutput = any>(config: EndpointConfig<TInput, TOutput>) {
  return config;
}

export class Feuille1 {
  static async findAll(_: { offset?: number; limit?: number } = {}) {
    return inMemoryRows;
  }

  static async create({ data, row }: { data?: Record<string, unknown>; row?: Record<string, unknown> }) {
    const payload = row ?? data ?? {};
    const createdRow = { id: inMemoryRows.length + 1, ...payload };
    inMemoryRows.push(createdRow);
    return createdRow;
  }

  static async update({
    id,
    data,
    row,
  }: {
    id: number;
    data?: Record<string, unknown>;
    row?: Record<string, unknown>;
  }) {
    const payload = row ?? data ?? {};
    const index = inMemoryRows.findIndex((existingRow) => existingRow.id === id);
    if (index >= 0) {
      inMemoryRows[index] = { ...inMemoryRows[index], ...payload };
      return inMemoryRows[index];
    }
    const createdRow = { id, ...payload };
    inMemoryRows.push(createdRow);
    return createdRow;
  }
}

export class OpenAIGpt5 {
  static async generateObject<TOutput>({
    responseFormat,
  }: {
    systemPrompt?: string;
    prompt?: string;
    responseFormat: TOutput;
  }) {
    return responseFormat;
  }
}
