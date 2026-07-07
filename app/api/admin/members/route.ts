// File: app/api/admin/members/route.ts
// Gabungan dari:
//  - app/api/admin/members/route.ts        (GET list, POST create)
//  - app/api/admin/members/[id]/route.ts   (PUT update, DELETE)
//
// Cara pakai dari client:
//  - List semua member : GET  /api/admin/members
//  - Buat member baru   : POST /api/admin/members
//  - Update member      : PUT    /api/admin/members?id=<id>
//  - Hapus member       : DELETE /api/admin/members?id=<id>

import { NextRequest, NextResponse } from 'next/server'
import { familySupabaseAdmin } from '@/lib/supabase/family/admin'

// ------------------------------------------------------------------
// GET — list semua member
// ------------------------------------------------------------------
export async function GET(request: NextRequest) {
  try {
    const { data, error } = await familySupabaseAdmin
      .from('family_members')
      .select('*')
      .order('generation', { ascending: true })
      .order('code', { ascending: true })

    if (error) {
      console.error('❌ Supabase error:', error)
      return NextResponse.json({ error: error.message }, { status: 500 })
    }

    return NextResponse.json(data || [])
  } catch (error) {
    console.error('❌ Error:', error)
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}

// ------------------------------------------------------------------
// POST — buat member baru
// ------------------------------------------------------------------
export async function POST(request: NextRequest) {
  try {
    const body = await request.json()

    //console.log('📝 Creating new member:', body.name)
    //console.log('📝 Data:', body)

    const { data, error } = await familySupabaseAdmin
      .from('family_members')
      .insert(body)
      .select()

    if (error) {
      console.error('❌ Supabase error:', error)
      return NextResponse.json(
        {
          error: 'Failed to create member',
          details: error.message,
          code: error.code,
        },
        { status: 500 }
      )
    }

    //console.log('✅ Member created successfully:', data)
    return NextResponse.json(data)
  } catch (error) {
    console.error('❌ Error:', error)
    return NextResponse.json(
      {
        error: 'Internal server error',
        details: error instanceof Error ? error.message : 'Unknown error',
      },
      { status: 500 }
    )
  }
}

// ------------------------------------------------------------------
// PUT — update member (id lewat query param ?id=)
// ------------------------------------------------------------------
export async function PUT(request: NextRequest) {
  try {
    const id = request.nextUrl.searchParams.get('id')

    if (!id) {
      return NextResponse.json({ error: 'Member id is required (?id=...)' }, { status: 400 })
    }

    const body = await request.json()

    //console.log(`📝 Updating member ${id}:`, body.name)

    const { data, error } = await familySupabaseAdmin
      .from('family_members')
      .update(body)
      .eq('id', id)
      .select()

    if (error) {
      console.error('❌ Supabase error:', error)
      return NextResponse.json(
        {
          error: 'Failed to update member',
          details: error.message,
          code: error.code,
        },
        { status: 500 }
      )
    }

    //console.log('✅ Member updated successfully:', data)
    return NextResponse.json(data)
  } catch (error) {
    console.error('❌ Error:', error)
    return NextResponse.json(
      {
        error: 'Internal server error',
        details: error instanceof Error ? error.message : 'Unknown error',
      },
      { status: 500 }
    )
  }
}

// ------------------------------------------------------------------
// DELETE — hapus member (id lewat query param ?id=)
// ------------------------------------------------------------------
export async function DELETE(request: NextRequest) {
  try {
    const id = request.nextUrl.searchParams.get('id')

    if (!id) {
      return NextResponse.json({ error: 'Member id is required (?id=...)' }, { status: 400 })
    }

    //console.log(`🗑️ Deleting member ${id}`)

    const { error } = await familySupabaseAdmin
      .from('family_members')
      .delete()
      .eq('id', id)

    if (error) {
      console.error('❌ Supabase error:', error)
      return NextResponse.json(
        {
          error: 'Failed to delete member',
          details: error.message,
          code: error.code,
        },
        { status: 500 }
      )
    }

    //console.log('✅ Member deleted successfully')
    return NextResponse.json({ success: true })
  } catch (error) {
    console.error('❌ Error:', error)
    return NextResponse.json(
      {
        error: 'Internal server error',
        details: error instanceof Error ? error.message : 'Unknown error',
      },
      { status: 500 }
    )
  }
}