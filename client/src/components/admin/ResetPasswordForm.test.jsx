import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { beforeEach, expect, it, vi } from 'vitest'
import ResetPasswordForm from './ResetPasswordForm'
import { resetCustomerPassword } from '../../api/settings.api'

vi.mock('../../api/settings.api', () => ({ resetCustomerPassword: vi.fn() }))

const customer = { id: 'u1', name: 'Minh Anh', email: 'anh@gmail.com' }
beforeEach(() => resetCustomerPassword.mockReset().mockResolvedValue({ message: 'Đã đặt mật khẩu mới' }))

it('mat khau yeu thi bao loi va khong gui', async () => {
  const user = userEvent.setup()
  render(<ResetPasswordForm customer={customer} />)
  await user.type(screen.getByLabelText('Mật khẩu mới'), '123')
  await user.click(screen.getByRole('button', { name: 'Đặt mật khẩu mới' }))
  expect(screen.getByText('Mật khẩu phải có ít nhất 8 ký tự')).toBeInTheDocument()
  expect(resetCustomerPassword).not.toHaveBeenCalled()
})

it('hoi lai roi moi doi', async () => {
  const user = userEvent.setup()
  render(<ResetPasswordForm customer={customer} />)
  await user.type(screen.getByLabelText('Mật khẩu mới'), 'khach2027')
  await user.click(screen.getByRole('button', { name: 'Đặt mật khẩu mới' }))
  expect(resetCustomerPassword).not.toHaveBeenCalled()
  await user.click(screen.getByRole('button', { name: 'Đặt lại' }))
  expect(resetCustomerPassword).toHaveBeenCalledWith('u1', 'khach2027')
})
