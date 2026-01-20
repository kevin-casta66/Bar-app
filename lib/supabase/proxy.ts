import { NextResponse, type NextRequest } from "next/server"

export async function updateSession(request: NextRequest) {
  // Simplemente pasar la request sin validaciones
  return NextResponse.next({
    request,
  })
}

// Rest of the code here (if needed)
