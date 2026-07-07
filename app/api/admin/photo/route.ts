// File: app/api/admin/photo/route.ts
// Gabungan dari:
//  - upload-photo/route.ts
//  - get-photo/route.ts
//  - delete-photo/route.ts
//  - /route.ts
//
// Cara pakai dari client: kirim POST ke /api/admin/photo?action=upload
// action yang tersedia: upload | get | delete | generate-token

import { NextRequest, NextResponse } from 'next/server'
import { familySupabaseAdmin } from '@/lib/supabase/family/admin'
import { cookies } from 'next/headers'
import { randomBytes } from 'crypto'

// ------------------------------------------------------------------
// Helper: cek auth admin (dipakai semua action)
// ------------------------------------------------------------------
async function requireAuth() {
  const cookieStore = cookies()
  const token = (await cookieStore).get('token')

  if (!token) {
    return {
      ok: false as const,
      response: NextResponse.json({ error: 'Unauthorized' }, { status: 401 }),
    }
  }

  return { ok: true as const }
}

// ------------------------------------------------------------------
// Action: generate-token
// ------------------------------------------------------------------
async function handleGenerateToken(request: NextRequest) {
  const { memberCode, phoneNumber } = await request.json()

  if (!memberCode) {
    return NextResponse.json({ error: 'Member code is required' }, { status: 400 })
  }

  // 1. Nonaktifkan token lama yang masih aktif
  await familySupabaseAdmin
    .from('upload_tokens')
    .update({
      used: true,
      notes: 'Digantikan oleh token baru',
    })
    .eq('member_code', memberCode)
    .eq('used', false)

  // 2. Generate token baru
  const newToken = randomBytes(32).toString('hex')
  const expiresAt = new Date()
  expiresAt.setHours(expiresAt.getHours() + 24)

  // 3. Simpan token baru
  const { data, error } = await familySupabaseAdmin
    .from('upload_tokens')
    .insert([
      {
        token: newToken,
        member_code: memberCode,
        phone_number: phoneNumber || null,
        expires_at: expiresAt.toISOString(),
        used: false,
        created_at: new Date().toISOString(),
      },
    ])
    .select()
    .single()

  if (error) throw error

  // 4. Generate link
  const uploadLink = `${process.env.NEXT_PUBLIC_APP_URL || 'http://localhost:3000'}/upload-photo?token=${newToken}`

  return NextResponse.json({
    success: true,
    token: newToken,
    link: uploadLink,
    expires_at: expiresAt,
    message: 'Token baru telah dibuat, berlaku 24 jam',
  })
}

// ------------------------------------------------------------------
// Action: delete
// ------------------------------------------------------------------
async function handleDelete(request: NextRequest) {
  const { filePath, memberCode } = await request.json()

  if (!filePath || !memberCode) {
    return NextResponse.json(
      { error: 'File path and member code are required' },
      { status: 400 }
    )
  }

  // Hapus dari storage
  const { error: deleteError } = await familySupabaseAdmin.storage
    .from('family-photos')
    .remove([filePath])

  if (deleteError) {
    console.error('Delete error:', deleteError)
    // Lanjutkan meskipun error (mungkin file sudah tidak ada)
  }

  // Update database
  const { error: updateError } = await familySupabaseAdmin
    .from('family_members')
    .update({
      photo_url: null,
      updated_at: new Date().toISOString(),
    })
    .eq('code', memberCode)

  if (updateError) {
    console.error('Update error:', updateError)
    return NextResponse.json({ error: 'Failed to update member' }, { status: 500 })
  }

  return NextResponse.json({
    success: true,
    message: 'Photo deleted successfully',
  })
}

// ------------------------------------------------------------------
// Action: get (generate signed URL)
// ------------------------------------------------------------------
async function handleGet(request: NextRequest) {
  const { filePath } = await request.json()

  if (!filePath) {
    return NextResponse.json({ error: 'File path is required' }, { status: 400 })
  }

  // Generate signed URL (1 jam)
  const { data, error } = await familySupabaseAdmin.storage
    .from('family-photos')
    .createSignedUrl(filePath, 3600)

  if (error) {
    console.error('Error generating signed URL:', error)
    return NextResponse.json({ error: 'Failed to generate photo URL' }, { status: 500 })
  }

  return NextResponse.json({
    signedUrl: data.signedUrl,
    expiresAt: new Date(Date.now() + 3600000).toISOString(),
  })
}

// ------------------------------------------------------------------
// Action: upload
// ------------------------------------------------------------------
async function handleUpload(request: NextRequest) {
  // 2. Ambil form data
  const formData = await request.formData()
  const file = formData.get('file') as File
  const memberCode = formData.get('memberCode') as string

  //console.log('📁 Upload photo - File info:', {
    //fileName: file?.name,
    //fileType: file?.type,
    //fileSize: file?.size,
    //memberCode,
  //})

  // 3. Validasi input
  if (!file || !memberCode) {
    return NextResponse.json(
      { error: 'File and member code are required' },
      { status: 400 }
    )
  }

  // 4. Validasi file
  const validTypes = ['image/jpeg', 'image/png', 'image/gif', 'image/webp']
  if (!validTypes.includes(file.type)) {
    return NextResponse.json(
      { error: 'Invalid file type. Use JPG, PNG, GIF, or WEBP' },
      { status: 400 }
    )
  }

  if (file.size > 5 * 1024 * 1024) {
    return NextResponse.json(
      { error: 'File size exceeds 5MB limit' },
      { status: 400 }
    )
  }

  // 5. Generate filename
  const fileExt = file.name.split('.').pop()
  const fileName = `${memberCode}_${Date.now()}.${fileExt}`
  const filePath = `${memberCode}/${fileName}`

  // 6. Convert file to buffer
  const bytes = await file.arrayBuffer()
  const buffer = Buffer.from(bytes)

  // 7. Upload ke Supabase Storage
  //console.log('📤 Uploading to Supabase:', filePath)

  const { data, error: uploadError } = await familySupabaseAdmin.storage
    .from('family-photos')
    .upload(filePath, buffer, {
      contentType: file.type,
      cacheControl: '3600',
      upsert: false,
    })

  if (uploadError) {
    console.error('❌ Upload error:', uploadError)
    return NextResponse.json(
      { error: `Failed to upload file: ${uploadError.message}` },
      { status: 500 }
    )
  }

  //console.log('✅ Upload success:', data)

  // 8. Update database
  const { error: updateError } = await familySupabaseAdmin
    .from('family_members')
    .update({
      photo_url: filePath,
      updated_at: new Date().toISOString(),
    })
    .eq('code', memberCode)

  if (updateError) {
    console.error('❌ Update error:', updateError)
    // File sudah terupload, tapi gagal update database
    // Hapus file yang sudah terupload
    await familySupabaseAdmin.storage.from('family-photos').remove([filePath])

    return NextResponse.json(
      { error: `Failed to update member: ${updateError.message}` },
      { status: 500 }
    )
  }

  //console.log('✅ Database updated for member:', memberCode)

  return NextResponse.json({
    success: true,
    filePath: filePath,
    message: 'Photo uploaded successfully',
  })
}

// ------------------------------------------------------------------
// Router utama
// ------------------------------------------------------------------
export async function POST(request: NextRequest) {
  const auth = await requireAuth()
  if (!auth.ok) return auth.response

  const action = request.nextUrl.searchParams.get('action')

  try {
    switch (action) {
      case 'upload':
        return await handleUpload(request)
      case 'get':
        return await handleGet(request)
      case 'delete':
        return await handleDelete(request)
      case 'generate-token':
        return await handleGenerateToken(request)
      default:
        return NextResponse.json(
          { error: 'Invalid or missing action. Use ?action=upload|get|delete|generate-token' },
          { status: 400 }
        )
    }
  } catch (error) {
    console.error(`❌ Error in /api/admin/photo (action=${action}):`, error)
    return NextResponse.json(
      {
        error: error instanceof Error ? error.message : 'Internal server error',
        details: process.env.NODE_ENV === 'development' ? String(error) : undefined,
      },
      { status: 500 }
    )
  }
}