import { NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'
import { getCurrentSession, hashPassword } from '@/lib/auth'

export async function GET() {
  try {
    const session = await getCurrentSession()
    if (!session || session.role !== 'SUPERADMIN') {
      return NextResponse.json(
        { error: 'Akses ditolak. Hanya Super Admin yang dapat mengakses data petugas.' },
        { status: 403 }
      )
    }

    const users = await prisma.user.findMany({
      select: {
        id: true,
        username: true,
        name: true,
        role: true,
        phone: true,
        createdAt: true,
        updatedAt: true,
      },
      orderBy: { createdAt: 'desc' },
    })

    return NextResponse.json({ data: users })
  } catch (error) {
    console.error('Error fetching users:', error)
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}

export async function POST(request: Request) {
  try {
    const session = await getCurrentSession()
    if (!session || session.role !== 'SUPERADMIN') {
      return NextResponse.json(
        { error: 'Akses ditolak. Hanya Super Admin yang dapat menambah petugas.' },
        { status: 403 }
      )
    }

    const body = await request.json()
    const { username, password, name, role = 'PERAWAT', phone } = body

    if (!username || !password || !name) {
      return NextResponse.json(
        { error: 'Username, password, dan nama lengkap wajib diisi' },
        { status: 400 }
      )
    }

    if (String(password).length < 6) {
      return NextResponse.json(
        { error: 'Password minimal 6 karakter' },
        { status: 400 }
      )
    }

    if (!['SUPERADMIN', 'PERAWAT', 'PENJAGA'].includes(role)) {
      return NextResponse.json(
        { error: 'Role harus SUPERADMIN, PERAWAT, atau PENJAGA' },
        { status: 400 }
      )
    }

    const cleanUsername = String(username).trim().toLowerCase()

    const existing = await prisma.user.findUnique({
      where: { username: cleanUsername },
    })

    if (existing) {
      return NextResponse.json(
        { error: `Username "${cleanUsername}" sudah digunakan` },
        { status: 400 }
      )
    }

    const hashedPassword = await hashPassword(password)

    const user = await prisma.user.create({
      data: {
        username: cleanUsername,
        password: hashedPassword,
        name: String(name).trim(),
        role: role as any,
        phone: phone ? String(phone).trim() : null,
      },
      select: {
        id: true,
        username: true,
        name: true,
        role: true,
        phone: true,
        createdAt: true,
      },
    })

    return NextResponse.json(
      { message: 'Petugas berhasil ditambahkan', data: user },
      { status: 201 }
    )
  } catch (error) {
    console.error('Error creating user:', error)
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}
