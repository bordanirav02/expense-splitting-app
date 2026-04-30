const categoryColors: Record<string, string> = {
  food: 'bg-orange-100 text-orange-700',
  utilities: 'bg-yellow-100 text-yellow-700',
  rent: 'bg-purple-100 text-purple-700',
  entertainment: 'bg-pink-100 text-pink-700',
  transport: 'bg-blue-100 text-blue-700',
  healthcare: 'bg-green-100 text-green-700',
  shopping: 'bg-red-100 text-red-700',
  other: 'bg-gray-100 text-gray-600',
}

export default function CategoryBadge({ category }: { category: string }) {
  const color = categoryColors[category.toLowerCase()] || categoryColors.other
  return (
    <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium capitalize ${color}`}>
      {category}
    </span>
  )
}
