package com.exambro.student.ui

import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.foundation.layout.padding
import androidx.compose.material3.Button
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.Text
import androidx.compose.runtime.Composable
import androidx.compose.ui.Modifier
import androidx.compose.ui.unit.dp

@Composable
fun TokenEntryScreen(
    authMode: String,
    errorMessage: String?,
    onTokenSubmit: (String, String) -> Unit,
) {
    Column(
        modifier = Modifier.fillMaxSize().padding(24.dp),
        verticalArrangement = Arrangement.spacedBy(12.dp),
    ) {
        Text("Masukkan Token Ujian", style = MaterialTheme.typography.headlineSmall)
        Text("Mode: $authMode", style = MaterialTheme.typography.bodyMedium)
        if (errorMessage != null) {
            Text(errorMessage, color = MaterialTheme.colorScheme.error)
        }
        Button(onClick = { onTokenSubmit("TEST123", "student-001") }) {
            Text("Mulai Session Ujian")
        }
    }
}
