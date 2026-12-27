import { useEffect, useState } from 'react'
import { loadLinkedHosts } from '../api.js'
import { sharedHandles } from './newConversation.js'

// Asks the account registry about handles several entries share, and renders
// again with each answer, so peopleRows can merge the ones it confirms.
export function useSharedHandles(users) {
  const [, answered] = useState(0)
  const shared = sharedHandles(users || []).join('\n')
  useEffect(() => {
    let active = true
    for (const handle of shared ? shared.split('\n') : []) {
      loadLinkedHosts(handle).then(() => { if (active) answered(count => count + 1) })
    }
    return () => { active = false }
  }, [shared])
}
