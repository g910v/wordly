import { ActionIcon, Alert, Button, Paper, Skeleton, Stack, Table, Text, TextInput, Title, VisuallyHidden } from '@mantine/core'
import { useDebouncedValue } from '@mantine/hooks'
import { ChevronLeft, ChevronRight, CircleAlert, Pencil, Plus, Search, X } from 'lucide-react'
import { useEffect, useRef, useState } from 'react'
import { useOutletContext } from 'react-router-dom'
import type { Word } from '../../shared/supabase/database.types'
import { countWords, listWords } from './api'
import type { WordEditorContext } from './wordEditorContext'
import classes from './words.module.css'

const pageSize = 25

type ListResult = {
  key: string
  search: string
  page: number
  data: Awaited<ReturnType<typeof listWords>> | null
}

function WordTable({ words, onEdit }: { words: Word[]; onEdit: (word: Word) => void }) {
  return (
    <Table className={classes.table} aria-label="Слова и переводы" role="table">
      <Table.Thead className={classes.tableHead} role="rowgroup">
        <Table.Tr role="row">
          <Table.Th scope="col">Английский</Table.Th>
          <Table.Th scope="col">Перевод</Table.Th>
          <Table.Th scope="col"><VisuallyHidden>Действия</VisuallyHidden></Table.Th>
        </Table.Tr>
      </Table.Thead>
      <Table.Tbody className={classes.tableBody} role="rowgroup">
        {words.map((word) => (
          <Table.Tr key={word.id} className={classes.wordRow} role="row">
            <Table.Td className={classes.english} role="cell" lang="en">{word.english}</Table.Td>
            <Table.Td className={classes.translation} role="cell">{word.russian}</Table.Td>
            <Table.Td className={classes.editCell} role="cell">
              <ActionIcon variant="subtle" aria-label={`Редактировать ${word.english}`} onClick={() => onEdit(word)}>
                <Pencil size={18} strokeWidth={1.8} aria-hidden="true" />
              </ActionIcon>
            </Table.Td>
          </Table.Tr>
        ))}
      </Table.Tbody>
    </Table>
  )
}

function DictionaryContent({ openWordEditor, wordsRevision }: Omit<WordEditorContext, 'creationCount'>) {
  const [search, setSearch] = useState('')
  const [query] = useDebouncedValue(search.trim(), 250)
  const [page, setPage] = useState(1)
  const [retry, setRetry] = useState(0)
  const [total, setTotal] = useState<number>()
  const [list, setList] = useState<ListResult>()
  const searchInput = useRef<HTMLInputElement>(null)

  const waitingForSearch = search.trim() !== query
  const requestKey = JSON.stringify([query, page, wordsRevision, retry])

  useEffect(() => {
    const request = new AbortController()
    void countWords(request.signal).then((count) => {
      if (!request.signal.aborted) setTotal(count)
    }).catch(() => {
      // The unfiltered list also reports the total if the count request fails.
    })
    return () => request.abort()
  }, [wordsRevision, retry])

  useEffect(() => {
    if (waitingForSearch) return

    const request = new AbortController()
    void listWords({ page, pageSize, search: query, signal: request.signal }).then((data) => {
      if (request.signal.aborted) return

      const lastPage = Math.max(1, Math.ceil(data.total / pageSize))
      if (page > lastPage) {
        setPage(lastPage)
        return
      }

      if (!query) setTotal(data.total)
      setList({ key: requestKey, search: query, page, data })
    }).catch((error: unknown) => {
      if (request.signal.aborted) return

      // A concurrent deletion can invalidate the requested range.
      if (page > 1 && typeof error === 'object' && error && 'code' in error && error.code === 'PGRST103') {
        setPage(1)
        return
      }

      setList({ key: requestKey, search: query, page, data: null })
    })
    return () => request.abort()
  }, [page, query, requestKey, waitingForSearch])

  function changeSearch(value: string) {
    setSearch(value)
    setPage(1)
  }

  function clearSearch() {
    changeSearch('')
    searchInput.current?.focus()
  }

  const currentList = !waitingForSearch && list?.key === requestKey ? list : undefined
  const refreshingList = !waitingForSearch && list?.search === query && list.page === page && list.data ? list : undefined
  const visibleList = currentList ?? refreshingList
  const pages = !waitingForSearch && list?.search === query ? Math.ceil((list.data?.total ?? 0) / pageSize) : 0
  const dictionaryTotal = !query ? currentList?.data?.total ?? total : total
  const dictionaryEmpty = dictionaryTotal === 0 || !query

  return (
    <Stack gap="md">
      <header>
        <Title order={1}>Словарь</Title>
        {dictionaryTotal !== undefined && <Text mt={4} size="sm" c="dimmed">Всего слов: {dictionaryTotal}</Text>}
      </header>
      <div className={classes.toolbar}>
        <TextInput
          className={classes.search}
          ref={searchInput}
          aria-label="Поиск слов"
          placeholder="Найти слово или перевод"
          autoComplete="off"
          inputMode="search"
          value={search}
          onChange={(event) => changeSearch(event.currentTarget.value)}
          leftSection={<Search size={18} strokeWidth={1.8} aria-hidden="true" />}
          rightSectionWidth={search ? 'var(--wordly-touch-target)' : undefined}
          rightSection={search ? (
            <ActionIcon variant="subtle" aria-label="Очистить поиск" onClick={clearSearch}>
              <X size={17} aria-hidden="true" />
            </ActionIcon>
          ) : undefined}
        />
        <Button className={classes.toolbarAdd} leftSection={<Plus size={19} aria-hidden="true" />} onClick={() => openWordEditor()}>
          Добавить
        </Button>
      </div>
      {currentList?.data && query && <Text role="status" size="sm" c="dimmed">Найдено: {currentList.data.total}</Text>}
      <section aria-label="Список слов" aria-busy={!currentList}>
        {!visibleList ? (
          <Paper withBorder radius="lg" p="lg">
            <VisuallyHidden role="status">Загрузка слов</VisuallyHidden>
            <Stack gap="lg" aria-hidden="true">
              {[68, 51, 60].map((width) => <Skeleton key={width} height={22} width={`${width}%`} />)}
            </Stack>
          </Paper>
        ) : !visibleList.data ? (
          <Alert className={classes.error} title="Не удалось загрузить слова" icon={<CircleAlert size={18} aria-hidden="true" />}>
            <Button mt="xs" variant="outline" onClick={() => setRetry((attempt) => attempt + 1)}>Повторить</Button>
          </Alert>
        ) : visibleList.data.words.length ? (
          <Paper withBorder radius="lg" className={classes.wordList}>
            <WordTable words={visibleList.data.words} onEdit={openWordEditor} />
          </Paper>
        ) : (
          <Paper withBorder radius="lg" p="lg">
            <Stack gap="xs" align="center" ta="center">
              <Title order={2}>{dictionaryEmpty ? 'Словарь пока пуст' : 'Слова не найдены'}</Title>
              <Text c="dimmed" size="sm">
                {dictionaryEmpty ? 'Добавь первое слово и его перевод.' : 'Попробуй изменить запрос.'}
              </Text>
              {dictionaryEmpty ? (
                <Button variant="light" leftSection={<Plus size={18} aria-hidden="true" />} onClick={() => openWordEditor()}>
                  Добавить слово
                </Button>
              ) : (
                <Button variant="subtle" onClick={clearSearch}>Очистить поиск</Button>
              )}
            </Stack>
          </Paper>
        )}
      </section>
      {pages > 1 && (
        <nav className={classes.pagination} aria-label="Страницы словаря">
          <ActionIcon variant="light" aria-label="Предыдущая страница" disabled={page <= 1} onClick={() => setPage(page - 1)}>
            <ChevronLeft size={20} aria-hidden="true" />
          </ActionIcon>
          <Text size="sm" c="dimmed" aria-live="polite">Страница {page} из {pages}</Text>
          <ActionIcon variant="light" aria-label="Следующая страница" disabled={page >= pages} onClick={() => setPage(page + 1)}>
            <ChevronRight size={20} aria-hidden="true" />
          </ActionIcon>
        </nav>
      )}
    </Stack>
  )
}

export function DictionaryPage() {
  const { creationCount, ...editor } = useOutletContext<WordEditorContext>()
  return <DictionaryContent key={creationCount} {...editor} />
}
