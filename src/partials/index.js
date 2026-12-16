// Components that can be used as custom tags in the course material
// (data/**/*.md). Each key is the tag name, e.g. <text-box>.
import PagesInThisSection from "./PagesInThisSection"
import TextBox from "./TextBox"
import SampleData from "./SampleData"
import SampleOutput from "./SampleOutput"
import TableOfContents from "./TableOfContents"
import PracticeTasks from "./PracticeTasks"
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableRow,
  TableTh,
} from "./Table"
import H1 from "./Headers/H1"
import H2 from "./Headers/H2"
import H3 from "./Headers/H3"
import H4 from "./Headers/H4"
import H5 from "./Headers/H5"
import H6 from "./Headers/H6"
import Hr from "./Hr"

const mapping = () => ({
  "pages-in-this-section": PagesInThisSection,
  "practice-tasks": PracticeTasks,
  "text-box": TextBox,
  "sample-data": SampleData,
  "sample-output": SampleOutput,
  "table-of-contents": TableOfContents,
  table: Table,
  tbody: TableBody,
  thead: TableHead,
  tr: TableRow,
  td: TableCell,
  th: TableTh,
  h1: H1,
  h2: H2,
  h3: H3,
  h4: H4,
  h5: H5,
  h6: H6,
  hr: Hr,
})

export default mapping
