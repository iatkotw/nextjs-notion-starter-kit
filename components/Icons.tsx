import { FaGithub } from '@react-icons/all-files/fa/FaGithub'
import { FiArrowLeft } from '@react-icons/all-files/fi/FiArrowLeft'
import { FiArrowRight } from '@react-icons/all-files/fi/FiArrowRight'
import { FiArrowUp } from '@react-icons/all-files/fi/FiArrowUp'
import { FiArrowUpRight } from '@react-icons/all-files/fi/FiArrowUpRight'
import { FiBookOpen } from '@react-icons/all-files/fi/FiBookOpen'
import { FiCheck } from '@react-icons/all-files/fi/FiCheck'
import { FiChevronDown } from '@react-icons/all-files/fi/FiChevronDown'
import { FiCopy } from '@react-icons/all-files/fi/FiCopy'
import { FiFileText } from '@react-icons/all-files/fi/FiFileText'
import { FiMail } from '@react-icons/all-files/fi/FiMail'
import { FiMapPin } from '@react-icons/all-files/fi/FiMapPin'
import { FiMenu } from '@react-icons/all-files/fi/FiMenu'
import { FiMoon } from '@react-icons/all-files/fi/FiMoon'
import { FiRss } from '@react-icons/all-files/fi/FiRss'
import { FiSearch } from '@react-icons/all-files/fi/FiSearch'
import { FiSun } from '@react-icons/all-files/fi/FiSun'
import { FiTerminal } from '@react-icons/all-files/fi/FiTerminal'
import { FiX } from '@react-icons/all-files/fi/FiX'

const icons = {
  left: FiArrowLeft,
  right: FiArrowRight,
  up: FiArrowUp,
  arrow: FiArrowUpRight,
  book: FiBookOpen,
  check: FiCheck,
  down: FiChevronDown,
  copy: FiCopy,
  file: FiFileText,
  mail: FiMail,
  pin: FiMapPin,
  menu: FiMenu,
  moon: FiMoon,
  rss: FiRss,
  search: FiSearch,
  sun: FiSun,
  terminal: FiTerminal,
  close: FiX,
  github: FaGithub
}
export function Icon({
  name,
  size = 18
}: {
  name: keyof typeof icons
  size?: number
}) {
  const Shape = icons[name]
  return <Shape aria-hidden='true' focusable='false' size={size} />
}
