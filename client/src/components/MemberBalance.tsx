interface Member {
  id: string
  name: string
  email: string
  avatarUrl?: string
}

interface MemberBalanceProps {
  member: Member
  balance: number
}

export default function MemberBalance({ member, balance }: MemberBalanceProps) {
  const isPositive = balance > 0
  const isNegative = balance < 0

  return (
    <div className="flex items-center gap-3 py-3 border-b border-gray-100 last:border-0">
      <div className="w-10 h-10 rounded-full bg-blue-100 flex items-center justify-center text-blue-700 font-semibold text-sm flex-shrink-0">
        {member.avatarUrl ? (
          <img src={member.avatarUrl} alt={member.name} className="w-10 h-10 rounded-full object-cover" />
        ) : (
          member.name.charAt(0).toUpperCase()
        )}
      </div>
      <div className="flex-1 min-w-0">
        <p className="font-medium text-gray-900 text-sm">{member.name}</p>
        <p className="text-xs text-gray-500">{member.email}</p>
      </div>
      <div className="text-right flex-shrink-0">
        {balance === 0 ? (
          <span className="text-sm text-gray-500">Settled up</span>
        ) : (
          <span className={`font-semibold text-sm ${isPositive ? 'text-green-600' : 'text-red-600'}`}>
            {isPositive ? `gets back $${balance.toFixed(2)}` : `owes $${Math.abs(balance).toFixed(2)}`}
          </span>
        )}
      </div>
    </div>
  )
}
