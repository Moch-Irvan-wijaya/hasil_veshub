export default function DataTable({ columns, rows, emptyMessage = "Belum ada data." }) {
  const gridColumns = `repeat(${columns.length}, minmax(140px, 1fr))`;
  return (
    <div className="dashboard-table" role="table">
     <div
      className="dashboard-table-head"
      role="row"
      style={{ gridTemplateColumns: gridColumns }}
      >
        {columns.map((column) => (
          <span key={column.key} role="columnheader">{column.label}</span>
        ))}
      </div>
      {rows.length === 0 ? (
        <div className="dashboard-empty">{emptyMessage}</div>
      ) : (
        rows.map((row, rowIndex) => (
         <div
          className="dashboard-table-row"
          role="row"
          key={row.id ?? rowIndex}
          style={{ gridTemplateColumns: gridColumns }}
        >
            {columns.map((column) => (
              <span role="cell" key={column.key}>
                {column.render ? column.render(row[column.key], row) : row[column.key]}
              </span>
            ))}
          </div>
        ))
      )}
    </div>
  );
}
