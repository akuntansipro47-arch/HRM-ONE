import { describe, expect, it, beforeEach } from 'vitest'
import { useHrmStore } from '@/stores/hrmStore'

describe('hrmStore', () => {
  beforeEach(() => {
    useHrmStore.getState().resetToSeed()
  })

  it('createRequest menambah request baru dengan status pending', () => {
    const before = useHrmStore.getState().requests.length
    useHrmStore.getState().createRequest({
      employeeId: 'emp_3',
      type: 'cuti',
      jenisCuti: 'tahunan',
      startDate: '2026-03-01',
      endDate: '2026-03-02',
      totalHari: 2,
      keterangan: 'Tes',
    })
    const after = useHrmStore.getState().requests
    expect(after.length).toBe(before + 1)
    expect(after[0].status).toBe('pending')
  })

  it('approveRequest mengubah status menjadi approved', () => {
    const target = useHrmStore.getState().requests.find((r) => r.status === 'pending')
    expect(target).toBeTruthy()
    useHrmStore.getState().approveRequest({ requestId: target!.id, approverName: 'Approver' })
    const updated = useHrmStore.getState().requests.find((r) => r.id === target!.id)
    expect(updated?.status).toBe('disetujui')
  })
})
