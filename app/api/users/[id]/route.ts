import { NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'
import { getCurrentSession, hashPassword } from '@/lib/auth'

export async function PUT(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const session = await getCurrentSession()
    if (!session || session.role !== 'SUPERADMIN') {
      return NextResponse.json({ error: 'Akses ditolak' }, { status: 403 })
    }

    const { id } = await params
    const userId = parseInt(id)
    if (isNaN(userId)) {
      return NextResponse.json({ error: 'ID tidak valid' }, { status: 400 })
    }

    const body = await request.json()
    const { name, role, phone, password } = body

    const user = await prisma.user.findUnique({
      where: { id: userId },
    })

    if (!user) {
      return NextResponse.json({ error: 'Petugas tidak ditemukan' }, { status: 404 })
    }

    const dataToUpdate: any = {}
    if (name) dataToUpdate.name = String(name).trim()
    if (phone !== undefined) dataToUpdate.phone = phone ? String(phone).trim() : null
    if (role && ['SUPERADMIN', 'PERAWAT', 'PENJAGA'].includes(role)) {
      dataToUpdate.role = role
    }
    if (password && String(password).trim().length >= 6) {
      dataToUpdate.password = await hashPassword(String(password).trim())
    }

    const updated = await prisma.user.update({
      where: { id: userId },
      data: dataToUpdate,
      select: {
        id: true,
        username: true,
        name: true,
        role: true,
        phone: true,
        updatedAt: true,
      },
    })

    return NextResponse.json({
      message: 'Data petugas berhasil diperbarui',
      data: updated,
    })
  } catch (error) {
    console.error('Error updating user:', error)
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}

export async function DELETE(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const session = await getCurrentSession()
    if (!session || session.role !== 'SUPERADMIN') {
      return NextResponse.json({ error: 'Akses ditolak' }, { status: 403 })
    }

    const { id } = await params
    const userId = parseInt(id)
    if (isNaN(userId)) {
      return NextResponse.json({ error: 'ID tidak valid' }, { status: 400 })
    }

    if (session.id === userId) {
      return NextResponse.json(
        { error: 'Anda tidak dapat menghapus akun Anda sendiri saat sedang login' },
        { status: 400 }
      )
    }

    await prisma.user.delete({
      where: { id: userId },
    })

    return NextResponse.json({ message: 'Petugas berhasil dihapus' })
  } catch (error) {
    console.error('Error deleting user:', error)
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}
