//File: app/api/family/public/route.ts
import { NextResponse } from 'next/server'
import { familySupabase } from '@/lib/supabase/family/client'

// 🔥 Gunakan familySupabase biasa (tanpa bypass RLS) untuk public
export async function GET() {
    try {
        const { data: members, error } = await familySupabase
            .from('family_members')
            .select('*')
            .order('generation', { ascending: true })
            .order('code', { ascending: true })

        if (error) {
            console.error('❌ Supabase error:', error)
            return NextResponse.json(
                { 
                    error: error.message,
                    members: [],
                    stats: getDefaultStats()
                },
                { status: 500 }
            )
        }

        // Hitung stats...
        const stats = calculateStats(members || [])
        
        return NextResponse.json({
            members: members || [],
            stats: stats
        })

    } catch (error) {
        console.error('❌ Error:', error)
        return NextResponse.json(
            { 
                error: 'Internal server error',
                members: [],
                stats: getDefaultStats()
            },
            { status: 500 }
        )
    }
}

function isSpouse(code: string): boolean {
    if (!code) return false
    return code.includes('-M1') || 
           code.includes('-1') ||
           /-\d+$/.test(code)
}

function getDefaultStats() {
    return {
        totalMembers: 0,
        totalGenerations: 0,
        totalMale: 0,
        totalFemale: 0,
        totalLiving: 0,
        totalDeceased: 0,
        totalAnak: 0,
        totalIncu: 0,
        totalBuyut: 0,
        totalBao: 0,
        totalUdeg: 0,
        totalPasangan: 0
    }
}

function calculateStats(members: any[]) {
    let totalAnak = 0
    let totalIncu = 0
    let totalBuyut = 0
    let totalBao = 0
    let totalUdeg = 0
    let totalPasangan = 0
    let totalLiving = 0
    let totalDeceased = 0

    members.forEach((member: any) => {
        // Status hidup/meninggal
        const isAlive = !member.death_date
        if (isAlive) {
            totalLiving++
        } else {
            totalDeceased++
        }
        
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
    })

    const totalMembers = members.length
    const totalMale = members.filter((m: any) => m.gender === 'pria').length
    const totalFemale = members.filter((m: any) => m.gender === 'perempuan').length
    
    const generations = members
        .map((m: any) => m.generation)
        .filter((g: any) => g !== null && g !== undefined)
    const totalGenerations = new Set(generations).size

    return {
        totalMembers,
        totalGenerations,
        totalMale,
        totalFemale,
        totalLiving,
        totalDeceased,
        totalAnak,
        totalIncu,
        totalBuyut,
        totalBao,
        totalUdeg,
        totalPasangan
    }
}