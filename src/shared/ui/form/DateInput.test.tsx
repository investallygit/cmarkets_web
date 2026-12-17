import { render, screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import i18n from 'i18next'
import { useState } from 'react'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { DateInput } from './DateInput'
import { Field } from './Field'

function Session({
  onChange,
  initial = '2026-12-15',
}: {
  onChange: (value: string | null) => void
  initial?: string | null
}) {
  const [value, setValue] = useState<string | null>(initial)
  return (
    <Field label="Session">
      <DateInput
        value={value}
        onChange={(next) => {
          setValue(next)
          onChange(next)
        }}
      />
    </Field>
  )
}

describe('DateInput, its calendar (ROADMAP step 101)', () => {
  afterEach(async () => {
    await i18n.changeLanguage('en')
  })

  it('opens on the date the field holds and takes the day clicked', async () => {
    const user = userEvent.setup()
    const onChange = vi.fn()
    render(<Session onChange={onChange} />)

    const opener = screen.getByRole('button', { name: 'Choose a date' })
    expect(opener).toHaveAttribute('aria-expanded', 'false')
    await user.click(opener)

    const calendar = screen.getByRole('dialog', { name: 'Choose a date' })
    expect(opener).toHaveAttribute('aria-expanded', 'true')
    expect(within(calendar).getByRole('heading')).toHaveTextContent('December 2026')
    const grid = within(calendar).getByRole('grid', { name: 'December 2026' })
    expect(
      within(grid)
        .getAllByRole('columnheader')
        .map((day) => day.textContent),
    ).toEqual(['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'])
    const selected = within(grid).getByRole('button', { name: 'Tuesday, December 15, 2026' })
    expect(selected).toHaveFocus()
    expect(selected.closest('td')).toHaveAttribute('aria-selected', 'true')

    await user.click(within(grid).getByRole('button', { name: 'Thursday, December 17, 2026' }))
    expect(onChange).toHaveBeenLastCalledWith('2026-12-17')
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument()
    expect(screen.getByRole('textbox', { name: 'Session' })).toHaveValue('17/12/2026')
    expect(opener).toHaveFocus()
  })

  it('moves by day, week and month from the keyboard, and Escape closes it', async () => {
    const user = userEvent.setup()
    const onChange = vi.fn()
    render(<Session onChange={onChange} />)
    await user.click(screen.getByRole('textbox', { name: 'Session' }))
    await user.keyboard('{Alt>}{ArrowDown}{/Alt}')
    const calendar = screen.getByRole('dialog', { name: 'Choose a date' })

    await user.keyboard('{ArrowRight}{ArrowDown}')
    expect(
      within(calendar).getByRole('button', { name: 'Wednesday, December 23, 2026' }),
    ).toHaveFocus()
    await user.keyboard('{End}')
    expect(
      within(calendar).getByRole('button', { name: 'Sunday, December 27, 2026' }),
    ).toHaveFocus()
    await user.keyboard('{PageDown}')
    expect(within(calendar).getByRole('heading')).toHaveTextContent('January 2027')
    expect(
      within(calendar).getByRole('button', { name: 'Wednesday, January 27, 2027' }),
    ).toHaveFocus()
    await user.keyboard('{Shift>}{PageUp}{/Shift}')
    expect(within(calendar).getByRole('heading')).toHaveTextContent('January 2026')
    await user.keyboard('{Enter}')
    expect(onChange).toHaveBeenLastCalledWith('2026-01-27')

    await user.click(screen.getByRole('button', { name: 'Choose a date' }))
    await user.click(screen.getByRole('button', { name: 'Next month' }))
    expect(screen.getByRole('heading')).toHaveTextContent('February 2026')
    expect(screen.getByRole('button', { name: 'Next month' })).toHaveFocus()
    await user.keyboard('{Escape}')
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument()
    expect(screen.getByRole('button', { name: 'Choose a date' })).toHaveFocus()
    expect(onChange).toHaveBeenCalledTimes(1)
  })

  it('opens on today when empty, names the months in French and closes on a click outside', async () => {
    await i18n.changeLanguage('fr')
    const user = userEvent.setup()
    render(
      <>
        <Session onChange={vi.fn()} initial={null} />
        <button type="button">Ailleurs</button>
      </>,
    )
    await user.click(screen.getByRole('button', { name: 'Choisir une date' }))

    const calendar = screen.getByRole('dialog', { name: 'Choisir une date' })
    expect(within(calendar).getAllByRole('columnheader')[0]).toHaveTextContent('lun.')
    const today = within(calendar).getByRole('button', { current: 'date' })
    expect(today).toHaveFocus()
    expect(within(calendar).getByRole('button', { name: 'Aujourd’hui' })).toBeInTheDocument()

    await user.click(screen.getByRole('button', { name: 'Ailleurs' }))
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument()
  })

  it('offers no calendar on a field that cannot change', () => {
    render(<DateInput value="2026-12-15" onChange={vi.fn()} disabled />)
    expect(screen.getByRole('button', { name: 'Choose a date' })).toBeDisabled()
  })
})
