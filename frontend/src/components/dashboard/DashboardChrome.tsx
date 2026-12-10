import { Box, Card, Flex, Heading, Icon, Text } from "@chakra-ui/react"
import type { ComponentProps, ReactNode } from "react"
import type { IconType } from "react-icons"

interface DashboardPanelProps {
  title: string
  description?: string
  action?: ReactNode
  children: ReactNode
  contentProps?: ComponentProps<typeof Card.Body>
}

export function DashboardPanel({
  action,
  children,
  contentProps,
  description,
  title,
}: DashboardPanelProps) {
  return (
    <Card.Root borderRadius="2xl" borderColor="border.subtle" overflow="hidden">
      <Card.Header gap={1} pb={2}>
        <Flex align="flex-start" gap={3} justify="space-between" wrap="wrap">
          <Box>
            <Heading size="md">{title}</Heading>
            {description ? (
              <Text color="fg.muted" fontSize="sm" mt={1}>
                {description}
              </Text>
            ) : null}
          </Box>
          {action ? <Box flexShrink={0}>{action}</Box> : null}
        </Flex>
      </Card.Header>
      <Card.Body pt={2} {...contentProps}>
        {children}
      </Card.Body>
    </Card.Root>
  )
}

interface MetricTileProps {
  accent: string
  hint?: ReactNode
  icon: IconType
  label: string
  value: ReactNode
}

export function MetricTile({
  accent,
  hint,
  icon,
  label,
  value,
}: MetricTileProps) {
  return (
    <Card.Root
      borderRadius="2xl"
      borderColor="border.subtle"
      overflow="hidden"
      position="relative"
      transition="transform 150ms ease, box-shadow 150ms ease"
      _hover={{ boxShadow: "lg", transform: "translateY(-2px)" }}
    >
      <Box bg={accent} h="3px" position="absolute" top={0} w="full" />
      <Card.Body gap={2} pt={5}>
        <Flex align="center" gap={2} justify="space-between">
          <Text
            color="fg.muted"
            fontSize="xs"
            fontWeight="semibold"
            letterSpacing="0.08em"
            textTransform="uppercase"
          >
            {label}
          </Text>
          <Icon as={icon} boxSize={5} color={accent} />
        </Flex>
        <Box fontSize="2xl" fontWeight="bold" lineHeight="1.1">
          {value}
        </Box>
        {hint ? (
          <Text color="fg.muted" fontSize="xs" lineHeight="1.5">
            {hint}
          </Text>
        ) : null}
      </Card.Body>
    </Card.Root>
  )
}

interface EmptyStateProps {
  message: string
}

export function EmptyState({ message }: EmptyStateProps) {
  return (
    <Flex
      align="center"
      bg="bg.subtle"
      borderColor="border.subtle"
      borderRadius="xl"
      borderStyle="dashed"
      borderWidth="1px"
      justify="center"
      minH="120px"
      p={6}
      textAlign="center"
    >
      <Text color="fg.muted" fontSize="sm">
        {message}
      </Text>
    </Flex>
  )
}
