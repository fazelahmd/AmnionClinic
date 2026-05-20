import { NextResponse } from 'next/server'

export function GET() {
  return NextResponse.json({
    data: {
      status: 'ok',
      service: 'amnion-clinic',
      timestamp: new Date().toISOString(),
    },
  })
}
