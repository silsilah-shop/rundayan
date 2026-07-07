//File: app/api/admin/stats/route.ts
import { NextResponse } from 'next/server'
import { familySupabaseAdmin } from '@/lib/supabase/family/admin'

// 🔥 Fungsi untuk mendeteksi pasangan dari CODE
function isSpouse(code: string): boolean {
    if (!code) return false
    return code.includes('-M1') || 
           code.includes('-1') ||
           /-\d+$/.test(code)
}

export async function GET() {
    try {
        //console.log('🚀 API Stats dipanggil')
        
        // 🔥 Gunakan familySupabaseAdmin
        const { data: allMembers, error } = await familySupabaseAdmin
            .from('family_members')
            .select('*')

        if (error) {
            console.error('❌ Supabase error:', error)
            return NextResponse.json(
                { error: error.message },
                { status: 500 }
            )
        }

        //console.log('✅ Total members:', allMembers?.length || 0)

        if (!allMembers || allMembers.length === 0) {
            return NextResponse.json({
                totalMembers: 0,
                totalGenerations: 0,
                recentMembers: [],
                totalMale: 0,
                totalFemale: 0,
                totalAnak: 0,
                totalIncu: 0,
                totalBuyut: 0,
                totalBao: 0,
                totalUdeg: 0,
                totalCanggah: 0,
                totalPasangan: 0
            })
        }

        // Hitung statistik
        const stats = calculateStats(allMembers)
        
        return NextResponse.json(stats)

    } catch (error) {
        console.error('❌ Error:', error)
        return NextResponse.json(
            { error: 'Internal server error' },
            { status: 500 }
        )
    }
}

function calculateStats(members: any[]) {
    let totalAnak = 0
    let totalIncu = 0
    let totalBuyut = 0
    let totalBao = 0
    let totalUdeg = 0
    let totalCanggah = 0
    let totalPasangan = 0

    members.forEach((member: any) => {
        const isSpouseFlag = isSpouse(member.code)
        
        if (isSpouseFlag) {
            totalPasangan++
            return
        }
        
        const gen = member.generation
        if (gen === 2) totalAnak++
        else if (gen === 3) totalIncu++
        else if (gen === 4) totalBuyut++
        else if (gen === 5) totalBao++
        else if (gen === 6) totalUdeg++
        else if (gen === 7) totalCanggah++
    })

    const totalMembers = members.length
    const totalMale = members.filter((m: any) => m.gender === 'pria').length
    const totalFemale = members.filter((m: any) => m.gender === 'perempuan').length
    
    const generations = members
        .map((m: any) => m.generation)
        .filter((g: any) => g !== null && g !== undefined)
    const totalGenerations = new Set(generations).size

    const recentMembers = members
        .sort((a: any, b: any) => {
            const dateA = a.created_at ? new Date(a.created_at).getTime() : 0
            const dateB = b.created_at ? new Date(b.created_at).getTime() : 0
            return dateB - dateA
        })
        .slice(0, 5)
        .map((m: any) => ({
            id: m.id,
            name: m.name,
            birth_date: m.birth_date,
            created_at: m.created_at
        }))

    return {
        totalMembers,
        totalGenerations,
        recentMembers,
        totalMale,
        totalFemale,
        totalAnak,
        totalIncu,
        totalBuyut,
        totalBao,
        totalUdeg,
        totalCanggah,
        totalPasangan
    }
}