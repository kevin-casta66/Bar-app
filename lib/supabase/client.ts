// Mock client - sin conexión a Supabase
import { appState, generateId } from "@/lib/mock-data"

export function createClient() {
  return {
    from: (table: string) => ({
      select: (columns: string = "*") => ({
        eq: (column: string, value: any) => ({
          order: (orderColumn: string, options?: any) => ({
            limit: (limit: number) => ({
              single: async () => {
                const data = (appState as any)[table]?.find((item: any) => item[column] === value)
                return { data: data || null, error: null }
              },
              maybeSingle: async () => {
                const data = (appState as any)[table]?.find((item: any) => item[column] === value)
                return { data: data || null, error: null }
              },
            }),
          }),
          single: async () => {
            const data = (appState as any)[table]?.find((item: any) => item[column] === value)
            return { data: data || null, error: null }
          },
        }),
        in: (column: string, values: any[]) => ({
          order: (orderColumn: string, options?: any) => Promise.resolve({
            data: (appState as any)[table]?.filter((item: any) => values.includes(item[column])) || [],
            error: null
          }),
        }),
        gte: (column: string, value: any) => ({
          order: (orderColumn: string, options?: any) => Promise.resolve({
            data: (appState as any)[table]?.filter((item: any) => new Date(item[column]) >= new Date(value)) || [],
            error: null
          }),
        }),
        order: (column: string, options?: any) => Promise.resolve({
          data: (appState as any)[table] || [],
          error: null
        }),
        limit: (limit: number) => ({
          single: async () => {
            const data = (appState as any)[table]?.[0] || null
            return { data, error: null }
          },
          maybeSingle: async () => {
            const data = (appState as any)[table]?.[0] || null
            return { data, error: null }
          },
        }),
        then: (resolve: any) => resolve({
          data: (appState as any)[table] || [],
          error: null
        }),
      }),
      insert: async (data: any) => {
        const newItem = { id: generateId(), ...data, created_at: new Date().toISOString(), updated_at: new Date().toISOString() }
        if (!(appState as any)[table]) (appState as any)[table] = []
        ;(appState as any)[table].push(newItem)
        return { data: newItem, error: null }
      },
      update: (data: any) => ({
        eq: async (column: string, value: any) => {
          const index = (appState as any)[table]?.findIndex((item: any) => item[column] === value)
          if (index !== -1) {
            ;(appState as any)[table][index] = { ...(appState as any)[table][index], ...data, updated_at: new Date().toISOString() }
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
