type EndpointConfig<TInput = unknown, TOutput = unknown> = {
  description?: string;
  inputSchema?: unknown;
  outputSchema?: unknown;
  execute?: (args: { input: TInput }) => Promise<TOutput> | TOutput;
};

const inMemoryRows: Array<Record<string, unknown> & { id: number }> = [];

export function createEndpoint<TInput = unknown, TOutput = unknown>(config: EndpointConfig<TInput, TOutput>) {
  return config;
}

export class Feuille1 {
  static async findAll() {
    return inMemoryRows;
  }

  static async create({ data }: { data: Record<string, unknown> }) {
    const row = { id: inMemoryRows.length + 1, ...data };
    inMemoryRows.push(row);
    return row;
  }

  static async update({ id, data }: { id: number; data: Record<string, unknown> }) {
    const index = inMemoryRows.findIndex((row) => row.id === id);
    if (index >= 0) {
      inMemoryRows[index] = { ...inMemoryRows[index], ...data };
      return inMemoryRows[index];
    }
    const row = { id, ...data };
    inMemoryRows.push(row);
    return row;
  }
}

export class OpenAIGpt5 {
  static async generateObject<TOutput>({ responseFormat }: { responseFormat: TOutput }) {
    return responseFormat;
  }
}
