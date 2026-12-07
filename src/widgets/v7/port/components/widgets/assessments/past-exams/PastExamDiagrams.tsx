/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React from 'react';
import { PastExamDrawingCanvas } from './PastExamDrawingCanvas';

// The individual diagram components were split out into
// src/components/widgets/assessments/past-exams/diagrams/ (group1-4) to keep
// each file under the 500-line limit. This file just holds the DiagramProps
// type and the type -> component dispatcher.
import {
  PlayingCardsDiagram,
  PixelGridRleDiagram,
  BusTopologyDiagram,
  SoundWaveDiagram,
  TruthTableDiagram,
  BinaryAdditionDiagram,
} from './diagrams/group1';
import {
  MatchingDiagram,
  IpoModelDiagram,
  CaesarTableDiagram,
  ConnectivityMediaDiagram,
  CpuBusDiagram,
  RansomwareDialog,
} from './diagrams/group2';
import {
  TcpIpModelDiagram,
  MazeDiagram,
  Pixel3ShadeImageDiagram,
  TraceTableDiagram,
  KnowledgeGraphDiagram,
  SoundGraphGridDiagram,
} from './diagrams/group3';
import {
  FlowchartSymbolsDiagram,
  FractionExpressionDiagram,
  FdeBusCompleteDiagram,
  ShiftTableDiagram,
  AirportBarrierDiagram,
  IpProtectionTableDiagram,
  AntiMalwareFlowchartDiagram,
} from './diagrams/group4';

export {
  PlayingCardsDiagram,
  PixelGridRleDiagram,
  BusTopologyDiagram,
  SoundWaveDiagram,
  TruthTableDiagram,
  BinaryAdditionDiagram,
  MatchingDiagram,
  IpoModelDiagram,
  CaesarTableDiagram,
  ConnectivityMediaDiagram,
  CpuBusDiagram,
  RansomwareDialog,
  TcpIpModelDiagram,
  MazeDiagram,
  Pixel3ShadeImageDiagram,
  TraceTableDiagram,
  KnowledgeGraphDiagram,
  SoundGraphGridDiagram,
  FlowchartSymbolsDiagram,
  FractionExpressionDiagram,
  FdeBusCompleteDiagram,
  ShiftTableDiagram,
  AirportBarrierDiagram,
  IpProtectionTableDiagram,
  AntiMalwareFlowchartDiagram,
};

interface DiagramProps {
  type?: string;
  data?: any;
  svg?: string;
  imageUrl?: string;
  onDrawingChange?: (dataUrl: string | null) => void;
}

export const PastExamDiagram: React.FC<DiagramProps> = ({ type, data, svg, imageUrl, onDrawingChange }) => {
  if (imageUrl) {
    return <PastExamDrawingCanvas imageUrl={imageUrl} onDrawingChange={onDrawingChange} />;
  }

  if (svg) {
    return (
      <div
        className="my-4 p-4 bg-white dark:bg-slate-950 rounded-xl border border-slate-200 dark:border-slate-800 flex justify-center overflow-x-auto shadow-xs"
        dangerouslySetInnerHTML={{ __html: svg }}
      />
    );
  }

  switch (type) {
    case 'cards':
      return <PlayingCardsDiagram />;
    case 'pixel_grid':
      return <PixelGridRleDiagram data={data} />;
    case 'bus_topology':
      return <BusTopologyDiagram />;
    case 'sound_wave':
      return <SoundWaveDiagram />;
    case 'truth_table':
      return <TruthTableDiagram data={data} />;
    case 'binary_addition':
      return <BinaryAdditionDiagram data={data} />;
    case 'matching':
      return <MatchingDiagram data={data} />;
    case 'ipo_model':
      return <IpoModelDiagram />;
    case 'caesar_table':
      return <CaesarTableDiagram data={data} />;
    case 'connectivity_media':
      return <ConnectivityMediaDiagram />;
    case 'cpu_bus_diagram':
      return <CpuBusDiagram />;
    case 'ransomware_dialog':
      return <RansomwareDialog />;
    case 'tcp_ip_model':
      return <TcpIpModelDiagram data={data} />;
    case 'maze_diagram':
      return <MazeDiagram />;
    case 'pixel_3shade_image':
      return <Pixel3ShadeImageDiagram />;
    case 'trace_table':
      return <TraceTableDiagram data={data} />;
    case 'knowledge_graph':
      return <KnowledgeGraphDiagram />;
    case 'sound_graph_grid':
      return <SoundGraphGridDiagram />;
    case 'flowchart_symbols':
      return <FlowchartSymbolsDiagram />;
    case 'fraction_expression':
      return <FractionExpressionDiagram data={data} />;
    case 'fde_bus_complete':
      return <FdeBusCompleteDiagram data={data} />;
    case 'shift_table':
      return <ShiftTableDiagram data={data} />;
    case 'airport_barrier':
      return <AirportBarrierDiagram />;
    case 'ip_protection_table':
      return <IpProtectionTableDiagram data={data} />;
    case 'antimalware_flowchart':
      return <AntiMalwareFlowchartDiagram />;
    default:
      return null;
  }
};
