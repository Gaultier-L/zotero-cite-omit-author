Attribute VB_Name = "CiteOmitAuthorMacro"
Sub CiteOmitAuthor()
#If Mac Then
    On Error GoTo unqualified
    Application.Run "ZoteroTemplate.Zotero.CallZotero", "addEditCitationOmitAuthor"
    Exit Sub
unqualified:
    On Error GoTo 0
    Application.Run "CallZotero", "addEditCitationOmitAuthor"
#Else
    Application.Run "ZoteroCommand", "addEditCitationOmitAuthor", True
#End If
End Sub
