import { useEffect, useState } from "react"
import { getAccountState, subscribeAccount } from "../services/scores"

// The signed-in student (or null), kept up to date
export default function useAccount() {
  const [account, setAccount] = useState(getAccountState())
  useEffect(() => subscribeAccount(setAccount), [])
  return account
}
