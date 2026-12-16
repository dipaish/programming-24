import React from "react"
import styled from "styled-components"
import withSimpleErrorBoundary from "../util/withSimpleErrorBoundary"

const Wrapper = styled.div`
  overflow-x: auto;
  margin: 1.5rem 0;
  border: 1px solid var(--color-border);
  border-radius: var(--radius);
  background: var(--color-surface);
`

const StyledTable = styled.table`
  width: 100%;
  margin: 0;
  border-collapse: collapse;

  th,
  td {
    padding: 1rem;
    border-bottom: 1px solid var(--color-border);
    text-align: left;
    vertical-align: top;
  }
  thead th {
    background: var(--color-surface-muted);
    font-weight: 700;
  }
  tbody tr:last-child td,
  tbody tr:last-child th {
    border-bottom: 0;
  }
`

export const Table = withSimpleErrorBoundary((props) => (
  <Wrapper>
    <StyledTable {...props} />
  </Wrapper>
))

export const TableBody = withSimpleErrorBoundary((props) => (
  <tbody {...props} />
))

export const TableCell = withSimpleErrorBoundary((props) => <td {...props} />)

export const TableTh = withSimpleErrorBoundary((props) => <th {...props} />)

export const TableHead = withSimpleErrorBoundary((props) => (
  <thead {...props} />
))

export const TableRow = withSimpleErrorBoundary((props) => <tr {...props} />)
