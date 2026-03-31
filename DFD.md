# Data Flow Diagram (Level 0)

Here is the extremely short Level 0 DFD (Context Diagram) for the College Admission System:

```mermaid
graph LR
    User((User))
    System((0.0<br>College Admission System))
    External((External Services))

    User -->|User details, Application Data| System
    System -->|Application Status| User
    
    System -->|Payment Info, Email Triggers| External
    External -->|Payment Verification| System
```
