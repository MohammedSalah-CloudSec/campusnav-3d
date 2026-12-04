// Fill is shared by mesh materials and the legend. Ink identifies the same
// symbols in the HTML overlay without relying on colour alone.
export const mapStyle = {
  Lab: { label: 'Lab', fill: '#87b6ec', ink: '#234b74' },
  Classroom: { label: 'Classroom', fill: '#edc982', ink: '#684b1c' },
  Office: { label: 'Office', fill: '#c9b5e6', ink: '#553d78' },
  Space: { label: 'Other space', fill: '#a9c7be', ink: '#315750' },
  corridor: { label: 'Corridor', fill: '#f8fafc', ink: '#4b5b70' },
  stairs: { label: 'Stairs', fill: '#b5c8ef', ink: '#354f80' },
  lift: { label: 'Elevator', fill: '#c3dcca', ink: '#2d5545' },
  selection: { label: 'Selected room', fill: '#73d3bd', ink: '#06544d' },
} as const
