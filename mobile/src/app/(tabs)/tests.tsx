/** Testlar: the timed tests for the student's school, in the real exam format. */
import { Pressable, View } from 'react-native'
import { ClipboardCheck, Users } from 'lucide-react-native'
import { Heading } from '@/components/ui/heading'
import { Text } from '@/components/ui/text'
import { Card } from '@/components/ui/card'
import { Badge, BadgeText } from '@/components/ui/badge'
import { Screen } from '@/components/screen'
import { Mascot } from '@/components/mascot'
import { Empty, Failed, Loading } from '@/components/state'
import { useApi } from '@/lib/use-api'
import { useI18n } from '@/lib/i18n'
import { openWeb } from '@/lib/open-web'

interface Mocks {
  templates: { key: string, name: string, timeMin: number, length: number }[]
  tests: { id: number, title: string, template: string, questions: number, takers: number, attempts: number, best: number | null, open: number | null }[]
}

export default function Tests() {
  const { t, locale } = useI18n()
  const { data, error, loading, refreshing, reload } = useApi<Mocks>('/api/mocks', { lang: locale })
  return (
    <Screen onRefresh={reload} refreshing={refreshing}>
      <View className="flex-row items-center gap-4 rounded-3xl bg-xp-soft p-5">
        <View className="flex-1 gap-1">
          <Heading size="xl">{t('tests.title')}</Heading>
          <Text className="text-sm text-muted-foreground">{t('tests.sub')}</Text>
        </View>
        <Mascot name="trophy" size={84} />
      </View>
      {loading
        ? <Loading />
        : error && !data
          ? <Failed code={error} onRetry={reload} />
          : !data?.tests.length
              ? <Empty text={t('tests.empty')} />
              : data.tests.map((x) => {
                  const tpl = data.templates.find(p => p.key === x.template)
                  return (
                    <Pressable key={x.id} onPress={() => openWeb(`/app/mocks/${x.id}`)} accessibilityRole="button" testID={`test-${x.id}`}>
                      <Card className="flex-row items-center gap-4 p-4">
                        <View className="h-12 w-12 items-center justify-center rounded-2xl bg-secondary">
                          <ClipboardCheck size={22} color="#7c3aed" />
                        </View>
                        <View className="flex-1 gap-1">
                          <Text className="font-body-bold text-base text-foreground">{x.title}</Text>
                          <Text className="text-xs text-muted-foreground" numberOfLines={2}>{tpl?.name}</Text>
                          <View className="flex-row items-center gap-3">
                            <Text className="text-xs text-muted-foreground">{t('tests.meta', { n: x.questions, min: tpl?.timeMin ?? 0 })}</Text>
                            <View className="flex-row items-center gap-1"><Users size={12} color="#6b6880" /><Text className="text-xs text-muted-foreground">{x.takers}</Text></View>
                          </View>
                        </View>
                        {x.open
                          ? <Badge variant="xp"><BadgeText>{t('mocks.inProgress')}</BadgeText></Badge>
                          : x.best !== null
                            ? <Badge variant="success"><BadgeText>{t('tests.best', { n: x.best })}</BadgeText></Badge>
                            : <Badge variant="secondary"><BadgeText>{t('mocks.new')}</BadgeText></Badge>}
                      </Card>
                    </Pressable>
                  )
                })}
    </Screen>
  )
}
