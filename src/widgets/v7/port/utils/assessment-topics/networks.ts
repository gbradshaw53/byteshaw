/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { TopicPool } from './types';

export const NETWORKS_POOL: TopicPool = {
  name: "Networks & The Internet",
  mcqs: [
    {
      question: "What does LAN stand for in computer networking?",
      correctOption: "Local Area Network",
      distractors: ["Large Access Network", "Logical Array Node", "Linked Application Network"],
      explanation: "A LAN covers a small geographical area, such as a school, house, or single office building."
    },
    {
      question: "Which network topology connects every device to a central switch or hub?",
      correctOption: "Star Topology",
      distractors: ["Bus Topology", "Ring Topology", "Mesh Topology"],
      explanation: "In a Star topology, all communications pass through a central hub or switch."
    },
    {
      question: "What is the role of DNS (Domain Name System) on the internet?",
      correctOption: "Translates human-readable domain names (like google.com) into numerical IP addresses",
      distractors: ["Encrypts passwords before sending them across Wi-Fi", "Stores website files on local hard drives", "Blocks pop-up advertisements in browsers"],
      explanation: "DNS acts as the phonebook of the internet, resolving domain names to IP addresses."
    },
    {
      question: "Which protocol provides secure, encrypted web communication?",
      correctOption: "HTTPS",
      distractors: ["HTTP", "FTP", "SMTP"],
      explanation: "HTTPS uses SSL/TLS encryption to protect web traffic between client and server."
    },
    {
      question: "What is a MAC address?",
      correctOption: "A unique hardware address permanently assigned to a Network Interface Card (NIC)",
      distractors: ["A temporary IP address assigned by a router", "An email account username on Apple devices", "A domain name extension for commercial sites"],
      explanation: "MAC addresses are physical identifiers assigned by manufacturers to network hardware."
    }
  ],
  texts: [
    {
      question: "Explain the main differences between a LAN (Local Area Network) and a WAN (Wide Area Network). Give an example of each.",
      placeholder: "Compare LAN and WAN...",
      sampleAnswer: "A LAN covers a small geographical area (e.g. school or home network) and is usually owned by the organization. A WAN covers a large geographical area (e.g. the Internet or bank branches nationwide) and uses third-party telecommunication infrastructure."
    },
    {
      question: "Describe how packet switching works when sending data across the Internet.",
      placeholder: "Detail packet switching...",
      sampleAnswer: "1. Data is split into small chunks called packets. 2. Each packet receives a header with source IP, destination IP, and sequence number. 3. Routers direct packets independently across the fastest paths. 4. The receiving device reassembles packets in order."
    }
  ],
  dragDrops: [
    {
      instruction: "Sort these networking hardware components by where they operate.",
      zones: ["Local Network Hardware", "Internet / Wide Network Hardware"],
      items: [
        { text: "Ethernet Cable (Cat6)", correctZone: "Local Network Hardware" },
        { text: "Network Switch", correctZone: "Local Network Hardware" },
        { text: "Undersea Fiber Optic Cable", correctZone: "Internet / Wide Network Hardware" },
        { text: "ISP Core Gateway Router", correctZone: "Internet / Wide Network Hardware" }
      ]
    },
    {
      instruction: "Classify these network types by how they connect devices.",
      zones: ["Wired Connection", "Wireless Connection"],
      zoneExplanations: {
        "Wired Connection": "Devices are physically connected using cables.",
        "Wireless Connection": "Devices connect using radio signals with no physical cable."
      },
      items: [
        { text: "Fibre Optic Backbone", correctZone: "Wired Connection" },
        { text: "Ethernet to a Desktop PC", correctZone: "Wired Connection" },
        { text: "Wi-Fi to a Laptop", correctZone: "Wireless Connection" },
        { text: "Bluetooth Headphones", correctZone: "Wireless Connection" }
      ]
    }
  ],
  matchers: [
    {
      instruction: "Match each network protocol to its primary function.",
      pairs: [
        { keyword: "HTTP / HTTPS", definition: "Transfers web pages and multimedia content across the web." },
        { keyword: "FTP", definition: "Transfers files between client and server computers on a network." },
        { keyword: "SMTP", definition: "Sends outgoing email messages between mail servers." },
        { keyword: "IP", definition: "Routes individual data packets across interconnected networks." }
      ]
    },
    {
      instruction: "Match each networking term to its correct definition.",
      pairs: [
        { keyword: "Router", definition: "Forwards data packets between different networks, e.g. a home network and the Internet." },
        { keyword: "Switch", definition: "Connects multiple devices within the same local network." },
        { keyword: "Bandwidth", definition: "The maximum amount of data that can be transferred over a connection per second." },
        { keyword: "IP Address", definition: "A unique numerical label identifying a device on a network." }
      ]
    }
  ]
};
