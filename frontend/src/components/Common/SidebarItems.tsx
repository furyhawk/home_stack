import { Flex, Icon, Text } from "@chakra-ui/react"
import { useQueryClient } from "@tanstack/react-query"
import { Link as RouterLink, useMatchRoute } from "@tanstack/react-router"
import { FiBriefcase, FiHome, FiSettings, FiUsers } from "react-icons/fi"
import type { IconType } from "react-icons/lib"
import { WiDaySunny } from "react-icons/wi"

import type { UserPublic } from "@/client"

const items = [
  { icon: FiHome, title: "Dashboard", path: "/" },
  { icon: FiBriefcase, title: "Items", path: "/items" },
  { icon: WiDaySunny, title: "Weather Hub", path: "/weather-hub" },
  { icon: FiSettings, title: "User Settings", path: "/settings" },
]

interface SidebarItemsProps {
  onClose?: () => void
  collapsed?: boolean
  showHeading?: boolean
}

interface Item {
  icon: IconType
  title: string
  path: string
}

const SidebarItems = ({
  onClose,
  collapsed = false,
  showHeading = true,
}: SidebarItemsProps) => {
  const queryClient = useQueryClient()
  const currentUser = queryClient.getQueryData<UserPublic>(["currentUser"])
  const matchRoute = useMatchRoute()

  const finalItems: Item[] = currentUser?.is_superuser
    ? [...items, { icon: FiUsers, title: "Admin", path: "/admin" }]
    : items

  return (
    <>
      {!collapsed && showHeading && (
        <Text
          color="fg.muted"
          fontSize="xs"
          fontWeight="bold"
          letterSpacing="0.08em"
          px={3}
          py={2}
          textTransform="uppercase"
        >
          Menu
        </Text>
      )}
      <Flex direction="column" gap={1}>
        {finalItems.map(({ icon, title, path }) => {
          const isActive = Boolean(
            matchRoute({ fuzzy: path !== "/", to: path }),
          )

          return (
            <RouterLink
              aria-label={title}
              key={title}
              onClick={onClose}
              title={collapsed ? title : undefined}
              to={path}
            >
              <Flex
                align="center"
                bg={isActive ? "ui.main/12" : undefined}
                borderRadius="lg"
                color={isActive ? "ui.main" : undefined}
                fontSize="sm"
                fontWeight={isActive ? "semibold" : "medium"}
                gap={3}
                justifyContent={collapsed ? "center" : "flex-start"}
                px={collapsed ? 0 : 3}
                py={2.5}
                transition="background-color 120ms ease, color 120ms ease"
                _hover={{ bg: isActive ? "ui.main/18" : "gray.subtle" }}
              >
                <Icon as={icon} boxSize={5} flexShrink={0} />
                {!collapsed && <Text truncate>{title}</Text>}
              </Flex>
            </RouterLink>
          )
        })}
      </Flex>
    </>
  )
}

export default SidebarItems
