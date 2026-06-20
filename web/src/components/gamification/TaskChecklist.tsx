import { cn } from '@/lib/utils'

interface Task {
  id: string
  name: string
  time: string
  points: string
  completed: boolean
}

interface TaskChecklistProps {
  tasks: Task[]
  className?: string
}

export function TaskChecklist({ tasks, className }: TaskChecklistProps) {
  const completedCount = tasks.filter((t) => t.completed).length

  return (
    <div className={cn('bg-surface-1 rounded-2xl p-5', className)}>
      <div className="flex items-center justify-between mb-3">
        <h3 className="font-semibold text-text-primary">今日关卡</h3>
        <span className="text-xs text-text-tertiary">
          {completedCount}/{tasks.length}
        </span>
      </div>

      <div className="space-y-2">
        {tasks.map((task) => (
          <div
            key={task.id}
            className={cn(
              'flex items-center gap-3 py-2 px-3 rounded-xl transition-colors',
              task.completed ? 'bg-success-50' : 'hover:bg-surface-2/50',
            )}
          >
            {/* 复选框 */}
            <div
              className={cn(
                'w-5 h-5 rounded-full border-2 flex items-center justify-center flex-shrink-0 transition-colors',
                task.completed
                  ? 'bg-success-500 border-success-500 text-white'
                  : 'border-surface-2',
              )}
            >
              {task.completed && (
                <svg
                  width="12"
                  height="12"
                  viewBox="0 0 12 12"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2"
                  strokeLinecap="round"
                  className="animate-scale-in"
                >
                  <path d="M2 6l3 3 5-5" />
                </svg>
              )}
            </div>

            {/* 任务信息 */}
            <div className="flex-1 min-w-0">
              <p
                className={cn(
                  'text-sm font-medium',
                  task.completed ? 'text-success-700 line-through' : 'text-text-primary',
                )}
              >
                {task.name}
              </p>
              <p className="text-xs text-text-tertiary">
                {task.time} · {task.points}
              </p>
            </div>
          </div>
        ))}
      </div>
    </div>
  )
}
