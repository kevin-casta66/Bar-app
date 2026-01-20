// Mock server client - sin conexión a Supabase
import { appState, generateId } from "@/lib/mock-data"

export async function createClient() {
  return {
    from: (table: string) => ({
      select: (columns: string = "*") => {
        const data = (appState as any)[table] || []
        
        return {
          eq: (column: string, value: any) => ({
            order: (orderColumn: string, options?: any) => ({
              limit: (limit: number) => ({
                single: async () => {
                  const item = data.find((i: any) => i[column] === value)
                  return { data: item || null, error: null }
                },
                maybeSingle: async () => {
                  const item = data.find((i: any) => i[column] === value)
                  return { data: item || null, error: null }
                },
              }),
            }),
            single: async () => {
              const item = data.find((i: any) => i[column] === value)
              return { data: item || null, error: null }
            },
          }),
          in: (column: string, values: any[]) => ({
            order: (orderColumn: string, options?: any) => Promise.resolve({
              data: data.filter((item: any) => values.includes(item[column])),
              error: null
            }),
          }),
          gte: (column: string, value: any) => ({
            order: (orderColumn: string, options?: any) => Promise.resolve({
              data: data.filter((item: any) => new Date(item[column]) >= new Date(value)),
              error: null
            }),
          }),
          order: (column: string, options?: any) => Promise.resolve({
            data,
            error: null
          }),
          limit: (limit: number) => ({
            single: async () => {
              return { data: data[0] || null, error: null }
            },
            maybeSingle: async () => {
              return { data: data[0] || null, error: null }
            },
          }),
          then: (resolve: any) => resolve({
            data,
            error: null
          }),
        }
      },
      insert: async (insertData: any) => {
        const newItem = { id: generateId(), ...insertData, created_at: new Date().toISOString(), updated_at: new Date().toISOString() }
        if (!(appState as any)[table]) (appState as any)[table] = []
        ;(appState as any)[table].push(newItem)
        return { data: newItem, error: null }
      },
      update: (updateData: any) => ({
        eq: async (column: string, value: any) => {
          const index = (appState as any)[table]?.findIndex((item: any) => item[column] === value)
          if (index !== -1) {
            ;(appState as any)[table][index] = { ...(appState as any)[table][index], ...updateData, updated_at: new Date().toISOString() }
          }
          return { data: null, error: null }
        },
      }),
      delete: () => ({
        eq: async (column: string, value: any) => {
          const index = (appState as any)[table]?.findIndex((item: any) => item[column] === value)
          if (index !== -1) {
            ;(appState as any)[table].splice(index, 1)
          }
          return { data: null, error: null }
        },
      }),
    }),
  }
}

export const createServerClient = createClient
