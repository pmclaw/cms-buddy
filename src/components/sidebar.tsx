import * as React from 'react'
import {
  ChevronRight,
  Folder,
  FolderOpen,
  Trash2,
} from 'lucide-react'
import { NavLink, useNavigate } from 'react-router'

import CharacterAvatar from '@/components/character-avatar'
import FigmaIcon from '@/components/figma-icon'
import { useToast } from '@/components/toast'
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from '@/components/ui/tooltip'
import { assets, navIcons } from '@/data/assets'
import {
  automationHistoryGroups,
  historyChats,
  historyCount,
  sidebarTaskCount,
} from '@/data/chat'
import { cn } from 'cn'

type NavItem = {
  to: string
  label: string
  icon: string
  end?: boolean
  /** 不显示选中态（点击后仍保持默认样式） */
  neverActive?: boolean
}

const navItems: NavItem[] = [
  { to: '/', label: '新任务', icon: navIcons.newTask, end: true, neverActive: true },
  { to: '/skills', label: '技能中心', icon: navIcons.skills },
  { to: '/automation', label: '自动化任务', icon: navIcons.automation },
  { to: '/experts', label: '专家助理', icon: navIcons.expert, end: true },
]

export default function Sidebar() {
  const navigate = useNavigate()
  const toast = useToast()
  const [chats, setChats] = React.useState(historyChats)
  const [taskGroups, setTaskGroups] = React.useState(automationHistoryGroups)
  const [expandedGroups, setExpandedGroups] = React.useState<Set<string>>(
    () => new Set([automationHistoryGroups[0].id])
  )
  const remainingHistoryCount = Math.max(
    0,
    historyCount - (historyChats.length - chats.length)
  )

  function deleteHistoryChat(id: string) {
    setChats((items) => items.filter((item) => item.id !== id))
    toast('已删除历史对话')
  }

  function toggleTaskGroup(id: string) {
    setExpandedGroups((current) => {
      const next = new Set(current)
      if (next.has(id)) {
        next.delete(id)
      } else {
        next.add(id)
      }
      return next
    })
  }

  function deleteAutomationRun(groupId: string, runId: string) {
    setTaskGroups((groups) =>
      groups.map((group) =>
        group.id === groupId
          ? { ...group, runs: group.runs.filter((run) => run.id !== runId) }
          : group
      )
    )
    toast('已删除执行记录')
  }

  function deleteAutomationRuns(groupId: string) {
    setTaskGroups((groups) =>
      groups.map((group) =>
        group.id === groupId ? { ...group, runs: [] } : group
      )
    )
    toast('已删除该自动化任务的全部执行记录')
  }

  return (
    <aside className="border-r-[0.5px] border-[rgba(0,0,0,0.1)] bg-white">
      <div className="flex h-full w-[240px] flex-col overflow-hidden px-3">
        <button
          type="button"
          onClick={() => navigate('/')}
          className="flex shrink-0 cursor-pointer items-center gap-2 py-3 pl-3 text-left"
        >
          <FigmaIcon src={assets.logo} size={32} alt="小招Buddy" />
          <span className="text-ink text-[16px] leading-[22px] font-semibold tracking-[0.2px]">
            小招Buddy
          </span>
        </button>

        <nav className="flex flex-col gap-[2px]">
          {navItems.map((item) => (
            <NavLink
              key={item.to}
              to={item.to}
              end={item.end}
              className={({ isActive }) =>
                cn(
                  'flex items-center gap-[10px] overflow-hidden rounded-[12px] px-[18px] py-[10px] transition-colors',
                  isActive && !item.neverActive
                    ? 'bg-[rgba(24,94,200,0.08)]'
                    : 'hover:bg-[rgba(40,50,83,0.04)]'
                )
              }
            >
              {({ isActive }) => {
                const active = isActive && !item.neverActive

                return (
                  <>
                    <FigmaIcon src={item.icon} size={20} />
                    <span
                      className={cn(
                        'text-[14px] leading-[22px] whitespace-nowrap',
                        active ? 'text-brand font-medium' : 'text-ink'
                      )}
                    >
                      {item.label}
                    </span>
                  </>
                )
              }}
            </NavLink>
          ))}
        </nav>

        <div className="scrollbar-slim flex min-h-0 flex-1 flex-col gap-[10px] overflow-y-auto pt-[10px] pb-4">
          <section>
            <div className="text-ink px-[10px] py-3 text-[14px] leading-[22px] font-medium">
              历史对话
            </div>
            <div className="flex flex-col">
              {chats.map((chat) => (
                <div
                  key={chat.id}
                  className="group relative rounded-[12px] hover:bg-[rgba(40,50,83,0.04)]"
                >
                  <button
                    type="button"
                    onClick={() => navigate(`/buddy/${chat.conversationId}`)}
                    className="flex w-full cursor-pointer items-center gap-1 px-2 py-1.5 text-left"
                  >
                    <CharacterAvatar character={chat.avatar} size={20} />
                    <span className="text-ink min-w-0 flex-1 truncate text-[12px] leading-[22px]">
                      {chat.title}
                    </span>
                    {chat.processing ? (
                      <span
                        title="处理中"
                        className="border-brand/25 border-t-brand size-[14px] shrink-0 animate-spin rounded-full border-[1.5px] motion-reduce:animate-none"
                      />
                    ) : null}
                    {chat.time ? (
                      <span className="text-sub shrink-0 text-[12px] leading-[22px] transition-opacity group-hover:opacity-0 group-has-[.history-delete-button:focus-visible]:opacity-0">
                        {chat.time}
                      </span>
                    ) : null}
                  </button>
                  {!chat.processing ? (
                    <button
                      type="button"
                      aria-label={`删除历史对话：${chat.title}`}
                      title="删除"
                      onClick={() => deleteHistoryChat(chat.id)}
                      className="history-delete-button text-sub hover:text-danger focus-visible:text-danger pointer-events-none absolute top-1/2 right-2 flex size-6 -translate-y-1/2 cursor-pointer items-center justify-center rounded-md opacity-0 transition-[color,opacity] group-hover:pointer-events-auto group-hover:opacity-100 focus-visible:pointer-events-auto focus-visible:opacity-100"
                    >
                      <Trash2 className="size-[14px]" strokeWidth={1.8} />
                    </button>
                  ) : null}
                </div>
              ))}
              <button
                type="button"
                onClick={() => toast(`共 ${remainingHistoryCount} 条历史对话`)}
                className="text-ink/50 hover:text-ink cursor-pointer px-2 py-1.5 text-left text-[12px] leading-[22px]"
              >
                查看更多（{remainingHistoryCount}）
              </button>
            </div>
          </section>

          <section>
            <div className="text-ink px-[10px] py-3 text-[14px] leading-[22px] font-medium">
              自动化任务
            </div>
            <TooltipProvider delayDuration={200}>
              <div className="flex flex-col">
                {taskGroups.map((group) => {
                  const expanded = expandedGroups.has(group.id)
                  const latestTime = group.runs[0]?.time

                  return (
                    <div key={group.id}>
                      <div className="group/automation-header relative rounded-[12px] hover:bg-[rgba(40,50,83,0.04)]">
                        <button
                          type="button"
                          aria-expanded={expanded}
                          aria-controls={`automation-runs-${group.id}`}
                          onClick={() => toggleTaskGroup(group.id)}
                          className="flex w-full cursor-pointer items-center gap-2 rounded-[12px] px-2 py-1.5 text-left"
                        >
                          {expanded ? (
                            <FolderOpen
                              className="text-ink size-[15px] shrink-0"
                              strokeWidth={1.7}
                            />
                          ) : (
                            <Folder
                              className="text-ink size-[15px] shrink-0"
                              strokeWidth={1.7}
                            />
                          )}
                          <span className="text-ink min-w-0 truncate text-[12px] leading-[22px]">
                            {group.title}
                          </span>
                          <ChevronRight
                            className={cn(
                              'text-sub size-[13px] shrink-0 transition-transform',
                              expanded && 'rotate-90'
                            )}
                            strokeWidth={1.8}
                          />
                          {latestTime ? (
                            <span className="text-sub ml-auto shrink-0 text-[12px] leading-[22px] transition-opacity group-hover/automation-header:opacity-0 group-focus-within/automation-header:opacity-0">
                              {latestTime}
                            </span>
                          ) : null}
                        </button>

                        {group.runs.length > 0 ? (
                          <Tooltip>
                            <TooltipTrigger asChild>
                              <button
                                type="button"
                                aria-label={`删除“${group.title}”的全部执行记录`}
                                onClick={() => deleteAutomationRuns(group.id)}
                                className="automation-group-delete-button text-sub hover:text-danger focus-visible:text-danger pointer-events-none absolute top-1/2 right-2 flex size-6 -translate-y-1/2 cursor-pointer items-center justify-center rounded-md opacity-0 transition-[color,opacity] group-hover/automation-header:pointer-events-auto group-hover/automation-header:opacity-100 focus-visible:pointer-events-auto focus-visible:opacity-100"
                              >
                                <Trash2 className="size-[14px]" strokeWidth={1.8} />
                              </button>
                            </TooltipTrigger>
                            <TooltipContent side="top">删除执行记录</TooltipContent>
                          </Tooltip>
                        ) : null}
                      </div>

                      {expanded ? (
                        <div
                          id={`automation-runs-${group.id}`}
                          className="flex flex-col"
                        >
                          {group.runs.map((run) => (
                            <div
                              key={run.id}
                              className="group/automation-run relative ml-[30px] rounded-[10px] hover:bg-[rgba(40,50,83,0.04)]"
                            >
                              <button
                                type="button"
                                onClick={() =>
                                  navigate(`/buddy/${run.conversationId}`)
                                }
                                className="flex w-full cursor-pointer items-center gap-2 rounded-[10px] py-1.5 pr-2 pl-2 text-left"
                              >
                                <span className="text-ink min-w-0 flex-1 truncate text-[12px] leading-[22px]">
                                  {run.title}
                                </span>
                                <span className="text-sub shrink-0 text-[12px] leading-[22px] transition-opacity group-hover/automation-run:opacity-0 group-focus-within/automation-run:opacity-0">
                                  {run.time}
                                </span>
                              </button>
                              <button
                                type="button"
                                aria-label={`删除执行记录：${run.title}（${run.time}）`}
                                title="删除"
                                onClick={() =>
                                  deleteAutomationRun(group.id, run.id)
                                }
                                className="automation-run-delete-button text-sub hover:text-danger focus-visible:text-danger pointer-events-none absolute top-1/2 right-2 flex size-6 -translate-y-1/2 cursor-pointer items-center justify-center rounded-md opacity-0 transition-[color,opacity] group-hover/automation-run:pointer-events-auto group-hover/automation-run:opacity-100 focus-visible:pointer-events-auto focus-visible:opacity-100"
                              >
                                <Trash2 className="size-[14px]" strokeWidth={1.8} />
                              </button>
                            </div>
                          ))}
                          {group.runs.length === 0 ? (
                            <p className="text-ink/40 py-1.5 pr-2 pl-[30px] text-[12px] leading-[22px]">
                              暂无执行记录
                            </p>
                          ) : null}
                        </div>
                      ) : null}
                    </div>
                  )
                })}
              </div>
            </TooltipProvider>
            <div className="flex flex-col">
              <button
                type="button"
                onClick={() => toast(`共 ${sidebarTaskCount} 个自动化任务`)}
                className="text-ink/50 hover:text-ink cursor-pointer px-2 py-1.5 text-left text-[12px] leading-[22px]"
              >
                查看更多（{sidebarTaskCount}）
              </button>
            </div>
          </section>
        </div>
      </div>
    </aside>
  )
}
