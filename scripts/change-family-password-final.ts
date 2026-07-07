import * as dotenv from 'dotenv'
dotenv.config({ path: '.env.local' })

async function changeFamilyPassword() {
  //console.log('🔧 CHANGE FAMILY PASSWORD VIA API')
  //console.log('═══════════════════════════════════')
  //console.log('')
  
  // Password admin yang benar
  const ADMIN_PASSWORD = 'Rund4yan'
  
  try {
    // 1. Login sebagai admin
    //console.log('🔑 Logging in as admin...')
    const loginResponse = await fetch('http://localhost:3000/api/family/auth/login', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ 
        username: 'admin', 
        password: ADMIN_PASSWORD 
      })
    })
    
    const loginData = await loginResponse.json()
    
    if (!loginData.success || !loginData.token) {
      console.error('❌ Admin login failed:', loginData)
      return
    }
    
    //console.log('✅ Admin logged in successfully')
    //console.log('📋 Token:', loginData.token.substring(0, 30) + '...')
    //console.log('')
    
    // 2. Ganti password keluarga dengan mengirim token di header
    //console.log('🔄 Changing password for user: keluarga')
    
    const changeResponse = await fetch('http://localhost:3000/api/admin/manage-password', {
      method: 'POST',
      headers: { 
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${loginData.token}` // ✅ Tambahkan token di header
      },
      body: JSON.stringify({
        adminUsername: 'admin',
        adminPassword: ADMIN_PASSWORD,
        targetUsername: 'keluarga',
        newPassword: 'keluarga123',
        targetRole: 'family'
      })
    })
    
    const changeData = await changeResponse.json()
    
    if (changeResponse.ok && changeData.success) {
      //console.log('✅ Password changed successfully!')
      //console.log('  Message:', changeData.message)
      //console.log('')
      //console.log('📋 New credentials for keluarga:')
      //console.log('  Username: keluarga')
      //console.log('  Password: keluarga123')
      //console.log('  Role: family')
      
      // Test login keluarga
      //console.log('')
      //console.log('🔐 Testing login keluarga...')
      const testLogin = await fetch('http://localhost:3000/api/family/auth/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ 
          username: 'keluarga', 
          password: 'keluarga123' 
        })
      })
      
      const testData = await testLogin.json()
      //console.log('  Result:', testData.success ? '✅ SUCCESS' : '❌ FAILED')
      
      if (testData.success) {
        //console.log('')
        //console.log('🎉 Semua berhasil!')
        //console.log('  Admin: admin / Rund4yan')
        //console.log('  Family: keluarga / keluarga123')
      }
      
    } else {
      console.error('❌ Change failed:', changeData.error || changeData)
    }
    
  } catch (error) {
    console.error('❌ Error:', error)
  }
}

changeFamilyPassword()
