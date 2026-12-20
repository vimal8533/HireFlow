import { useContext } from 'react'
import { RecruitmentContext } from '../context/recruitmentContextValue'

export function useRecruitment() {
  const context = useContext(RecruitmentContext)
  if (!context) {
    throw new Error('useRecruitment must be used inside RecruitmentProvider')
  }
  return context
}
