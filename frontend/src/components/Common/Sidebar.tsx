import { Box, Flex, IconButton, Text } from "@chakra-ui/react"
import { useQueryClient } from "@tanstack/react-query"
import { useState } from "react"
import { FaBars } from "react-icons/fa"
import { FiChevronLeft, FiChevronRight, FiLogOut } from "react-icons/fi"

import type { UserPublic } from "@/client"
import useAuth from "@/hooks/useAuth"
import {
  DrawerBackdrop,
  DrawerBody,
  DrawerCloseTrigger,
  DrawerContent,
  DrawerRoot,
  DrawerTrigger,
} from "../ui/drawer"
import SidebarItems from "./SidebarItems"

const RAIL_WIDTH = "76px"
const EXPANDED_WIDTH = "288px"

function DesktopSidebar() {
  const [hovered, setHovered] = useState(false)
  const [pinned, setPinned] = useState(false)
  const expanded = pinned || hovered

  return (
    <Box
      display={{ base: "none", md: "block" }}
      flexShrink={0}
      h="full"
      position="relative"
      transition="width 180ms ease"
      w={pinned ? EXPANDED_WIDTH : RAIL_WIDTH}
    >
      <Flex
        aria-label="Main navigation"
        as="nav"
        bg="bg.subtle"
        borderColor="border.subtle"
        borderRightWidth="1px"
        boxShadow={hovered && !pinned ? "xl" : "none"}
        direction="column"
        gap={3}
        h="full"
        left={0}
        onBlurCapture={(event) => {
          if (
            !event.currentTarget.contains(event.relatedTarget as Node | null)
          ) {
            setHovered(false)
          }
        }}
        onFocusCapture={() => setHovered(true)}
        onMouseEnter={() => setHovered(true)}
        onMouseLeave={() => setHovered(false)}
        overflow="hidden"
        p={3}
        position={pinned ? "relative" : "absolute"}
        top={0}
        transition="width 180ms ease, box-shadow 180ms ease"
        w={expanded ? EXPANDED_WIDTH : RAIL_WIDTH}
        zIndex={20}
      >
        <Flex
          align="center"
          gap={2}
          justify={expanded ? "space-between" : "center"}
          minH="32px"
        >
          {expanded ? (
            <Text
              color="fg.muted"
              fontSize="xs"
              fontWeight="bold"
              letterSpacing="0.08em"
              px={2}
              textTransform="uppercase"
            >
              Menu
            </Text>
          ) : null}
          <IconButton
            aria-label={pinned ? "Unpin sidebar" : "Pin sidebar open"}
            onClick={() => setPinned((value) => !value)}
            size="xs"
            title={pinned ? "Unpin sidebar" : "Pin sidebar open"}
            variant="ghost"
          >
            {pinned ? <FiChevronLeft /> : <FiChevronRight />}
          </IconButton>
        </Flex>

        <Box flex="1" minH={0} overflowX="hidden" overflowY="auto">
          <SidebarItems collapsed={!expanded} showHeading={false} />
        </Box>
      </Flex>
    </Box>
  )
}

const Sidebar = () => {
  const queryClient = useQueryClient()
  const currentUser = queryClient.getQueryData<UserPublic>(["currentUser"])
  const { logout } = useAuth()
  const [open, setOpen] = useState(false)

  return (
    <>
      {/* Mobile */}
      <DrawerRoot
        placement="start"
        open={open}
        onOpenChange={(e) => setOpen(e.open)}
      >
        <DrawerBackdrop />
        <DrawerTrigger asChild>
          <IconButton
            variant="ghost"
            color="inherit"
            display={{ base: "flex", md: "none" }}
            aria-label="Open Menu"
            position="absolute"
            zIndex="100"
            m={4}
          >
            <FaBars />
          </IconButton>
        </DrawerTrigger>
        <DrawerContent maxW="xs">
          <DrawerCloseTrigger />
          <DrawerBody>
            <Flex flexDir="column" justify="space-between">
              <Box>
                <SidebarItems onClose={() => setOpen(false)} />
                <Flex
                  as="button"
                  onClick={() => {
                    logout()
                  }}
                  alignItems="center"
                  gap={4}
                  px={4}
                  py={2}
                >
                  <FiLogOut />
                  <Text>Log Out</Text>
                </Flex>
              </Box>
              {currentUser?.email && (
                <Text fontSize="sm" p={2} truncate maxW="sm">
                  Logged in as: {currentUser.email}
                </Text>
              )}
            </Flex>
          </DrawerBody>
          <DrawerCloseTrigger />
        </DrawerContent>
      </DrawerRoot>

      {/* Desktop */}
      <DesktopSidebar />
    </>
  )
}

export default Sidebar
